using UnrealBuildTool;

public class LoopMonitorEditorTarget : TargetRules
{
    public LoopMonitorEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("LoopMonitor");
    }
}
