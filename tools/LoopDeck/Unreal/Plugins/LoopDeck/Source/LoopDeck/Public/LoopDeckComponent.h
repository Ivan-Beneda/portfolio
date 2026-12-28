#pragma once

#include "CoreMinimal.h"
#include "Components/SynthComponent.h"
#include "LoopDeckComponent.generated.h"

struct FLoopDeckBank;

/** Load once during scene setup. Call Start, then vary the layer count during play. */
UCLASS(ClassGroup = (Audio), meta = (BlueprintSpawnableComponent))
class LOOPDECK_API ULoopDeckComponent final : public USynthComponent
{
    GENERATED_BODY()

public:
    explicit ULoopDeckComponent(const FObjectInitializer& ObjectInitializer);

    /** Read Content/LoopDeck/<BankName>.zip. Omit the extension. Stop before replacing a bank. */
    UFUNCTION(BlueprintCallable, Category = "Loop Deck")
    bool LoadLoop(const FString& BankName);

    /** Bed, then kick, lead and hat. Changing layers does not reset the clock. */
    UFUNCTION(BlueprintCallable, Category = "Loop Deck")
    void SetLayers(int32 Count);

    /** C++ entry point for an original in-memory export. Call on the game thread. */
    bool LoadArchive(TConstArrayView<uint8> Bytes);

    /** One independent mono renderer per call, sharing the immutable samples and layer target. */
    virtual ISoundGeneratorPtr CreateSoundGenerator(const FSoundGeneratorInitParams& Params) override;

protected:
    virtual bool Init(int32& SampleRate) override;

private:
    FCriticalSection BankLock;
    TSharedPtr<FLoopDeckBank, ESPMode::ThreadSafe> Bank;
    int32 LayerCount = 1;
};
