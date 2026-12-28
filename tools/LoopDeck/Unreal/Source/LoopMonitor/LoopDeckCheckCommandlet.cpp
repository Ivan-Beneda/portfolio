#include "LoopDeckCheckCommandlet.h"

#include "LoopDeckComponent.h"
#include "Misc/FileHelper.h"
#include "Misc/Parse.h"
#include "Misc/Paths.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, LoopMonitor, "LoopMonitor");

ULoopDeckCheckCommandlet::ULoopDeckCheckCommandlet()
{
    IsClient = false;
    IsServer = false;
    IsEditor = true;
    LogToConsole = true;
}

int32 ULoopDeckCheckCommandlet::Main(const FString& Params)
{
    FString Folder;
    if (!FParse::Value(*Params, TEXT("Fixtures="), Folder))
    {
        UE_LOG(LogTemp, Error, TEXT("Expected -Fixtures=<folder> from Checks/fixtures.py"));
        return 2;
    }
    ULoopDeckComponent* Deck = NewObject<ULoopDeckComponent>();
    FSoundGeneratorInitParams Audio{};
    Audio.NumChannels = 1;
    Audio.SampleRate = 44100;
    if (Deck->CreateSoundGenerator(Audio) || Deck->LoadLoop(TEXT("")) || Deck->LoadLoop(TEXT("../Loop")))
    {
        return 3;
    }
    Deck->SetLayers(0);
    if (!Deck->LoadLoop(TEXT("Loop")))
    {
        UE_LOG(LogTemp, Error, TEXT("Expected an unmodified export at Content/LoopDeck/Loop.zip"));
        return 4;
    }

    auto Read = [&Folder](const FString& File, TArray<uint8>& Bytes)
    {
        return FFileHelper::LoadFileToArray(Bytes, *(Folder / File));
    };
    for (const TCHAR* Name : {TEXT("Short"), TEXT("Truncated"), TEXT("Damaged"), TEXT("Rate"),
        TEXT("Stereo"), TEXT("Length"), TEXT("Name"), TEXT("Directory"), TEXT("Method")})
    {
        TArray<uint8> Bytes;
        if (!Read(FString(Name) + TEXT(".zip"), Bytes) || Deck->LoadArchive(Bytes))
        {
            UE_LOG(LogTemp, Error, TEXT("Failed negative case %s"), Name);
            return 5;
        }
    }

    TArray<int16> Expected[4];
    int32 Length = 0;
    for (int32 I = 0; I < 4; ++I)
    {
        TArray<uint8> Raw;
        if (!Read(FString::Printf(TEXT("Ref%d.pcm"), I + 1), Raw)
            || Raw.Num() < 117600 || Raw.Num() > 1411200 || (Raw.Num() & 1))
        {
            return 6;
        }
        if (I && Length * 2 != Raw.Num())
        {
            return 7;
        }
        Length = Raw.Num() / 2;
        Expected[I].SetNumUninitialized(Length);
        for (int32 N = 0; N < Length; ++N)
        {
            Expected[I][N] = int16(int32(Raw[2 * N]) | (int32(Raw[2 * N + 1]) << 8));
        }
    }

    int64 Samples = 0;
    int64 Blocks = 0;
    double MaxError = 0;
    for (int32 Rate : {44100, 48000, 96000})
    {
        Audio.SampleRate = float(Rate);
        auto Value = [&](int32 I, int64 N)
        {
            // Independent clock, computed from the absolute output frame.
            const double T = double(N * 44100) / double(Rate);
            const int64 Base = int64(T);
            const auto& Data = Expected[I];
            const double L = Data[Base % Length];
            const double R = Data[(Base + 1) % Length];
            return (L + (T - double(Base)) * (R - L)) / 32768.0;
        };
        auto Render = [&](const ISoundGeneratorPtr& Voice, int64 First, int32 Frames, int32 Layer, int32 Fade)
        {
            float Out[1024];
            for (int32 Offset = 0; Offset < Frames;)
            {
                const int32 Size = FMath::Min(Frames - Offset, int32(1 + ((Blocks * 137 + 41) % 1024)));
                if (Voice->GetNextBuffer(Out, Size, true) != Size)
                {
                    return false;
                }
                ++Blocks;
                for (int32 N = 0; N < Size; ++N)
                {
                    const double Sample = Out[N];
                    if (!FMath::IsFinite(Sample) || FMath::Abs(Sample) > 1.0)
                    {
                        return false;
                    }
                    if (Offset + N >= Fade)
                    {
                        const double Reference = Value(Layer, First + Offset + N);
                        MaxError = FMath::Max(MaxError, FMath::Abs(Sample - Reference));
                    }
                }
                Samples += Size;
                Offset += Size;
            }
            return true;
        };
        for (int32 I = 0; I < 4; ++I)
        {
            Deck->SetLayers(I + 1);
            ISoundGeneratorPtr Voice = Deck->CreateSoundGenerator(Audio);
            if (!Voice || Voice->GetNumChannels() != 1)
            {
                return 8;
            }
            Voice->OnBeginGenerate();
            const int32 Twice = int32((int64(Length) * 2 * Rate) / 44100) + 71;
            if (!Render(Voice, 0, Twice, I, 0))
            {
                return 9;
            }
            int64 First = Twice;
            for (const int32 Count : {0, 3, 5, 2, 4})
            {
                Deck->SetLayers(Count);
                const int32 Span = Rate / 2 + 11;
                if (!Render(Voice, First, Span, FMath::Clamp(Count, 1, 4) - 1, int32(0.45 * Rate)))
                {
                    return 10;
                }
                First += Span;
            }
            Voice->OnEndGenerate();
        }
    }
    if (MaxError > 0.00001)
    {
        UE_LOG(LogTemp, Error, TEXT("Unexpected playback deviation %.9f"), MaxError);
        return 11;
    }
    UE_LOG(LogTemp, Display, TEXT("LOOP_DECK_UE_OK frames=%lld blocks=%lld source=%d max_error=%.9f rates=44100,48000,96000"),
        Samples, Blocks, Length, MaxError);
    return 0;
}
