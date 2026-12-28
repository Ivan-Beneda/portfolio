#include "LoopDeckComponent.h"

#include "HAL/FileManager.h"
#include "Misc/Crc.h"
#include "Misc/Paths.h"
#include "Misc/ScopeLock.h"
#include "Modules/ModuleManager.h"
#include "Serialization/Archive.h"

#include <atomic>

IMPLEMENT_MODULE(FDefaultModuleImpl, LoopDeck)

struct FLoopDeckBank
{
    TArray<int16> Stems[4];
    std::atomic<int32> Target{1};
};

namespace LoopDeck
{
constexpr int32 Rate = 44100;
constexpr int32 MaxSize = 8 * 1024 * 1024;
constexpr const ANSICHAR* Files[] = {
    "LoopDeck/bed.wav", "LoopDeck/kick.wav", "LoopDeck/lead.wav", "LoopDeck/hat.wav",
    "LoopDeck/mix.wav", "LoopDeck/pattern.mid", "LoopDeck/pattern.json", "LoopDeck/README.md"
};

uint32 U16(const uint8* P)
{
    return uint32(P[0]) | (uint32(P[1]) << 8);
}

uint32 U32(const uint8* P)
{
    return U16(P) | (U16(P + 2) << 16);
}

bool IsPCM(const uint8* P, uint32 Length)
{
    return Length >= 117644 && Length <= 1411244 && !(Length & 1)
        && U32(P) == 0x46464952 && U32(P + 4) == Length - 8
        && U32(P + 8) == 0x45564157 && U32(P + 12) == 0x20746d66
        && U32(P + 16) == 16 && U32(P + 20) == 0x00010001
        && U32(P + 24) == Rate && U32(P + 28) == Rate * 2
        && U32(P + 32) == 0x00100002 && U32(P + 36) == 0x61746164
        && U32(P + 40) == Length - 44;
}

// Only the fixed, stored export. No decompression, disk extraction or embedded script loading.
bool Decode(TConstArrayView<uint8> Bytes, FLoopDeckBank& Result)
{
    if (Bytes.Num() < 1024 || Bytes.Num() > MaxSize)
    {
        return false;
    }
    const uint8* Data = Bytes.GetData();
    const uint32 End = Bytes.Num() - 22;
    const uint8* E = Data + End;
    const uint32 Directory = U32(E + 16);
    if (U32(E) != 0x06054b50 || U32(E + 4) || U32(E + 8) != 0x00080008 || U16(E + 20)
        || Directory > End || U32(E + 12) != End - Directory)
    {
        return false;
    }
    uint32 Entry = 0;
    uint32 Central = Directory;
    uint32 WavBytes = 0;
    for (int32 I = 0; I < UE_ARRAY_COUNT(Files); ++I)
    {
        const uint32 Size = FCStringAnsi::Strlen(Files[I]);
        const uint32 Start = Entry + 30 + Size;
        if (Start > Directory || Central + 46 + Size > End)
        {
            return false;
        }
        const uint8* H = Data + Entry;
        const uint8* C = Data + Central;
        const uint32 Length = U32(H + 18);
        if (U32(H) != 0x04034b50 || U32(C) != 0x02014b50 || U32(C + 42) != Entry
            || U32(C + 32) || FMemory::Memcmp(H + 4, C + 6, 26)
            || U32(H + 6) != 0x0800 || U32(H + 26) != Size
            || FMemory::Memcmp(H + 30, Files[I], Size) || FMemory::Memcmp(C + 46, Files[I], Size)
            || !Length || U32(H + 22) != Length || Length > Directory - Start)
        {
            return false;
        }
        const uint8* Content = Data + Start;
        if (FCrc::MemCrc32(Content, int32(Length)) != U32(H + 14))
        {
            return false;
        }
        if (I < 5)
        {
            if ((WavBytes && Length != WavBytes) || !IsPCM(Content, Length))
            {
                return false;
            }
            WavBytes = Length;
            if (I < 4)
            {
                TArray<int16>& Out = Result.Stems[I];
                Out.SetNumUninitialized((Length - 44) / 2);
                for (int32 N = 0; N < Out.Num(); ++N)
                {
                    Out[N] = static_cast<int16>(U16(Content + 44 + 2 * N));
                }
            }
        }
        Entry = Start + Length;
        Central += 46 + Size;
    }
    return Entry == Directory && Central == End;
}

// The render thread owns its cursor and gains, and reads only one atomic target per block.
// Phase runs in exact source-frame fractions, with denominator OutputRate.
class FRenderer final : public ISoundGenerator
{
    TSharedPtr<FLoopDeckBank, ESPMode::ThreadSafe> Bank;
    const int32 OutputRate;
    int64 Phase = 0;
    float Gain[4]{};
    const float Weight;

public:
    FRenderer(TSharedPtr<FLoopDeckBank, ESPMode::ThreadSafe> InBank, int32 InRate)
        : Bank(MoveTemp(InBank))
        , OutputRate(InRate)
        , Weight(1.0f - FMath::Exp(-1.0f / (0.038f * InRate)))
    {
        const int32 Layers = Bank->Target.load(std::memory_order_relaxed);
        for (int32 I = 0; I < 4; ++I)
        {
            Gain[I] = I < Layers ? 1.0f : 0.0f;
        }
    }

    virtual int32 GetNumChannels() const override { return 1; }

    virtual int32 OnGenerateAudio(float* OutAudio, int32 NumSamples) override
    {
        const int32 Layers = Bank->Target.load(std::memory_order_relaxed);
        const int32 Count = Bank->Stems[0].Num();
        const int64 Period = int64(Count) * OutputRate;
        for (int32 N = 0; N < NumSamples; ++N)
        {
            const int32 A = int32(Phase / OutputRate);
            const int32 B = A + 1 == Count ? 0 : A + 1;
            const float Fraction = float(Phase - int64(A) * OutputRate) / float(OutputRate);
            float Sum = 0;
            for (int32 I = 0; I < 4; ++I)
            {
                const TArray<int16>& Data = Bank->Stems[I];
                const float Target = I < Layers ? 1.0f : 0.0f;
                const float Delta = Target - Gain[I];
                Gain[I] = FMath::Abs(Delta) < 0.00015f ? Target : Gain[I] + Delta * Weight;
                Sum += Gain[I] * FMath::Lerp(float(Data[A]), float(Data[B]), Fraction);
            }
            OutAudio[N] = FMath::Clamp(Sum / 32768.0f, -1.0f, 1.0f);
            Phase += Rate;
            if (Phase >= Period)
            {
                Phase -= Period;
            }
        }
        return NumSamples;
    }
};
} // namespace LoopDeck

ULoopDeckComponent::ULoopDeckComponent(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer)
{
    bAutoActivate = false;
    bAllowSpatialization = false;
    bAlwaysPlay = true;
    NumChannels = 1;
}

bool ULoopDeckComponent::LoadLoop(const FString& BankName)
{
    if (!IsInGameThread() || BankName.IsEmpty() || BankName.Len() > 96)
    {
        return false;
    }
    for (const TCHAR Ch : BankName)
    {
        if (!FChar::IsAlnum(Ch) && Ch != TEXT('_') && Ch != TEXT('-') && Ch != TEXT(' '))
        {
            return false;
        }
    }
    const FString File = FPaths::ProjectContentDir() / TEXT("LoopDeck") / (BankName + TEXT(".zip"));
    TUniquePtr<FArchive> Reader(IFileManager::Get().CreateFileReader(*File));
    if (!Reader || Reader->TotalSize() < 1024 || Reader->TotalSize() > LoopDeck::MaxSize)
    {
        return false;
    }
    TArray<uint8> Bytes;
    Bytes.SetNumUninitialized(int32(Reader->TotalSize()));
    Reader->Serialize(Bytes.GetData(), Bytes.Num());
    return !Reader->IsError() && LoadArchive(Bytes);
}

bool ULoopDeckComponent::LoadArchive(TConstArrayView<uint8> Bytes)
{
    if (!IsInGameThread() || IsActive())
    {
        return false;
    }
    auto Next = MakeShared<FLoopDeckBank, ESPMode::ThreadSafe>();
    if (!LoopDeck::Decode(Bytes, Next.Get()))
    {
        return false;
    }
    Next->Target.store(LayerCount, std::memory_order_relaxed);
    FScopeLock Guard(&BankLock);
    Bank = Next;
    return true;
}

void ULoopDeckComponent::SetLayers(int32 Count)
{
    if (!IsInGameThread())
    {
        return;
    }
    LayerCount = FMath::Clamp(Count, 1, 4);
    FScopeLock Guard(&BankLock);
    if (Bank)
    {
        Bank->Target.store(LayerCount, std::memory_order_relaxed);
    }
}

bool ULoopDeckComponent::Init(int32& SampleRate)
{
    NumChannels = 1;
    return SampleRate > 0;
}

ISoundGeneratorPtr ULoopDeckComponent::CreateSoundGenerator(const FSoundGeneratorInitParams& Params)
{
    const int32 Rate = FMath::RoundToInt(Params.SampleRate);
    FScopeLock Guard(&BankLock);
    if (!Bank || Params.NumChannels != 1 || Rate < 8000 || Rate > 384000)
    {
        return nullptr;
    }
    return MakeShared<LoopDeck::FRenderer, ESPMode::ThreadSafe>(Bank, Rate);
}
