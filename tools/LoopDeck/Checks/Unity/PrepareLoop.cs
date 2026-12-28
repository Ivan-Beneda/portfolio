// Run from AgentScripts/, outside Assets, in a clean, dedicated test project.
using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

public static class PrepareLoop
{
    public static string Create()
    {
        const string path = "Assets/LoopCheck.unity";
        if (SceneManager.GetActiveScene().isDirty || System.IO.File.Exists(path))
            throw new InvalidOperationException("Use a blank, dedicated test project.");

        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        var probe = new GameObject("Stereo comparison");
        probe.AddComponent<AudioListener>();
        probe.AddComponent<LoopDeckCheck>();
        if (!EditorSceneManager.SaveScene(scene, path)) throw new InvalidOperationException("Save failed.");
        return path;
    }
}
