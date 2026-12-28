#pragma once

#include "CoreMinimal.h"
#include "Commandlets/Commandlet.h"
#include "LoopDeckCheckCommandlet.generated.h"

UCLASS()
class ULoopDeckCheckCommandlet final : public UCommandlet
{
    GENERATED_BODY()

public:
    ULoopDeckCheckCommandlet();
    virtual int32 Main(const FString& Params) override;
};
