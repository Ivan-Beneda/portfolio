// For a standalone test build only, never attach in a game scene.
// Left: actual four-source player. Right: independently summed PCM reference.
// AudioRenderer keeps the hardware output silent throughout the comparison.
using System;
using System.IO;
using System.Linq;
using LoopDeck;
using Unity.Collections;
using UnityEngine;

[DefaultExecutionOrder(500)]
public sealed class LoopDeckCheck : MonoBehaviour
{
    static readonly string[] Broken = { "Short", "Truncated", "Damaged", "Rate", "Stereo",
                                        "Length", "Name", "Directory", "Method" };
    static readonly int[] Levels = { 4, 1, 3, 2, 4 };
    readonly AudioSource[] control = new AudioSource[4];
    readonly float[] peaks = new float[Levels.Length];
    readonly float[] deviations = new float[Levels.Length];
    readonly long[] counts = new long[Levels.Length];
    AudioSource[] stems;
    LoopDeckPlayer deck;
    int rate, stage, visuals;
    double start, since, span;
    bool recording, done;
    long reads;

    static string Arg(string key)
    {
        string prefix = "-" + key + "=";
        return Environment.GetCommandLineArgs().First(v => v.StartsWith(prefix, StringComparison.Ordinal))
            .Substring(prefix.Length);
    }

    static void Check(bool success, string label)
    {
        if (!success) throw new InvalidOperationException(label);
    }

    void Awake()
    {
        try
        {
            Time.captureFramerate = 60;
            Check(AudioSettings.speakerMode == AudioSpeakerMode.Stereo, "Stereo output required");
            rate = AudioSettings.outputSampleRate;
            Check(rate > 0 && AudioRenderer.Start(), "Offline stereo renderer required");
            recording = true;
            var folder = Arg("Fixtures");
            var asset = Resources.Load<TextAsset>(Arg("Bank"));
            Check(asset != null, "Missing .bytes resource");
            Check(asset.bytes.SequenceEqual(File.ReadAllBytes(Path.Combine(folder, "Loop.zip"))),
                "Imported archive bytes");

            foreach (string name in Broken)
            {
                var bytes = File.ReadAllBytes(Path.Combine(folder, name + ".zip"));
                Check(!LoopDeckArchive.Decode(bytes, out var reject) && reject == null, name);
            }

            var root = new GameObject("Four sources");
            deck = root.AddComponent<LoopDeckPlayer>();
            deck.playOnEnable = false;
            deck.SetLayers(5);
            Check(deck.Load(asset) && deck.Layers == 4, "Load");
            int length = deck.LoopSamples;
            span = length / 44100.0;
            var sum = new float[length];
            for (int i = 0; i < 4; ++i)
            {
                var raw = File.ReadAllBytes(Path.Combine(folder, "Ref" + (i + 1) + ".pcm"));
                Check(raw.Length == 2 * length, "PCM length");
                var data = new float[length];
                for (int n = 0; n < length; ++n)
                    data[n] = BitConverter.ToInt16(raw, n * 2) / 32768f;
                var src = gameObject.AddComponent<AudioSource>();
                src.playOnAwake = false;
                src.loop = true;
                src.dopplerLevel = 0;
                src.spatialBlend = 0f;
                src.priority = 32;
                src.panStereo = 1;
                src.volume = i == 3 ? 1f : 0f;
                src.clip = AudioClip.Create("Reference", length, 1, 44100, false);
                Check(src.clip.SetData(data, 0), "PCM upload");
                control[i] = src;
            }

            deck.Play();
            Check(deck.Running && !deck.Load(null), "Start and lock");
            start = deck.ScheduledStart;
            stems = root.GetComponentsInChildren<AudioSource>();
            Check(stems.Length == 4, "Source count");
            foreach (var src in control) src.PlayScheduled(start);
            for (int i = 0; i < stems.Length; ++i)
            {
                var src = stems[i];
                src.panStereo = -1;
                Check(src.loop && src.clip.channels == 1 && src.clip.frequency == 44100, "Voice");
                var data = new float[length];
                var reference = new float[length];
                Check(src.clip.GetData(data, 0) && control[i].clip.GetData(reference, 0), "Read back");
                for (int n = 0; n < length; ++n)
                {
                    sum[n] += data[n];
                    Check(sum[n] == reference[n], "Clip sum");
                    ++reads;
                }
            }
            since = start;
        }
        catch (Exception ex) { Failure(ex); }
    }

    void LateUpdate()
    {
        if (done) return;
        try
        {
            Check(++visuals < 12000, "Renderer stalled");
            int frames = AudioRenderer.GetSampleCountForCaptureFrame();
            Check(frames >= 0 && frames <= 2 * rate, "Frame size");
            using (var buffer = new NativeArray<float>(2 * frames, Allocator.Temp))
            {
                Check(AudioRenderer.Render(buffer), "Render");
                double elapsed = AudioSettings.dspTime - since;
                if (elapsed > (stage == 0 ? 0.06 : 0.59))
                {
                    for (int i = 0; i < buffer.Length; i += 2)
                    {
                        float left = buffer[i], right = buffer[i + 1];
                        if (!(Mathf.Abs(left) < 1.01f && Mathf.Abs(right) < 1.01f))
                            throw new InvalidOperationException("Peak " + left + " / " + right +
                                " stage=" + stage + " frame=" + (i / 2) + " of " + frames +
                                " times=" + string.Join(",", stems.Select(s => s.timeSamples)) +
                                " refs=" + string.Join(",", control.Select(s => s.timeSamples)) +
                                " levels=" + string.Join(",", stems.Select(s => s.volume)));
                        peaks[stage] = Mathf.Max(peaks[stage], Mathf.Abs(right));
                        deviations[stage] = Mathf.Max(deviations[stage], Mathf.Abs(left - right));
                        ++counts[stage];
                    }
                }
                if (elapsed < (stage == 0 ? 2 * span + 0.24 : 0.75 + span)) return;
            }
            Check(deck.Running && deck.ScheduledStart == start, "Restart");
            for (int i = 0; i < 4; ++i)
                Check(stems[i].volume == (i < Levels[stage] ? 1f : 0f), "Fade");
            if (++stage < Levels.Length)
            {
                since = AudioSettings.dspTime;
                deck.SetLayers(Levels[stage] == 1 ? 0 : Levels[stage]);
                // Each reference is already the sum of the first N stems.
                for (int i = 0; i < 4; ++i) control[i].volume = i + 1 == deck.Layers ? 1f : 0f;
                return;
            }

            Debug.Log("LOOP_DECK_UNITY_READ levels=" + string.Join(",", Levels) +
                " peak=" + string.Join(",", peaks) + " deviation=" + string.Join(",", deviations) +
                " counts=" + string.Join(",", counts));
            Check(peaks.Max() > 0.0001f && counts.Min() > 0, "Output missing");
            Check(deviations.Max() < 0.0002f, "Playback mismatch");
            deck.enabled = false;
            Check(!deck.Running && stems.All(s => !s.isPlaying), "Stop on disable");
            Debug.Log("LOOP_DECK_UNITY_OK length=" + deck.LoopSamples + " read=" + reads +
                " rate=" + rate + " rendered=" + counts.Sum() + " bad=" + Broken.Length);
            Finish(0);
        }
        catch (Exception ex) { Failure(ex); }
    }

    void Failure(Exception ex)
    {
        Debug.LogError("LOOP_DECK_UNITY_FAIL frame=" + visuals + " " + ex);
        Finish(1);
    }

    void Finish(int code)
    {
        done = true;
        foreach (var src in control) if (src) src.Stop();
        if (deck) deck.Stop();
        if (recording) AudioRenderer.Stop();
        Application.Quit(code);
    }
}
