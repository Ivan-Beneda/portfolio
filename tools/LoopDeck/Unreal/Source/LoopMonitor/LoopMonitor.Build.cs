using UnrealBuildTool;

public class LoopMonitor : ModuleRules
{
    public LoopMonitor(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine" });
        PrivateDependencyModuleNames.AddRange(new[] { "AudioMixer", "LoopDeck" });
    }
}
