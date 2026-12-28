using System;
using System.Text;
using UnityEngine;
using UnityEngine.Audio;

namespace LoopDeck
{
    /// Drop onto a GameObject and assign an exported ZIP copied to a .bytes asset.
    /// Load on the main thread during scene setup. No importer or global audio changes.
    [DisallowMultipleComponent]
    public sealed class LoopDeckPlayer : MonoBehaviour
    {
        public TextAsset bank;
        public bool playOnEnable = true;
        [Range(1, 4)] public int initialLayers = 1;
        [Range(0f, 1f)] public float volume = 1f;
        public AudioMixerGroup output;

        public int Layers { get; private set; } = 1;
        public int LoopSamples { get; private set; }
        public double ScheduledStart { get; private set; }
        public bool Running { get; private set; }

        readonly AudioSource[] sources = new AudioSource[4];
        readonly float[] gain = new float[4];
        GameObject voices;
        AudioClip[] audioClips;
        TextAsset bound;
        double previousAudioTime;

        void Awake() => SetLayers(initialLayers);

        void OnEnable()
        {
            if (playOnEnable && bank) Play();
        }

        void OnDisable() => Stop();

        void OnDestroy()
        {
            Release(audioClips);
            if (voices) Destroy(voices);
        }

        static void Release(AudioClip[] clips)
        {
            if (clips == null) return;
            foreach (var clip in clips)
                if (clip) Destroy(clip);
        }

        /// A failed load never replaces the current loop. Stop before changing banks.
        public bool Load(TextAsset next)
        {
            if (!next || Running) return false;
            if (next == bound && audioClips != null) return true;
            if (!LoopDeckArchive.Decode(next.bytes, out var pcm)) return false;

            var ready = new AudioClip[4];
            for (int i = 0; i < ready.Length; ++i)
            {
                ready[i] = AudioClip.Create("Loop Deck / " + LoopDeckArchive.Names[i],
                    pcm[i].Length, 1, 44100, false);
                if (!ready[i] || !ready[i].SetData(pcm[i], 0))
                {
                    Release(ready);
                    return false;
                }
            }
            Release(audioClips);
            audioClips = ready;
            LoopSamples = pcm[0].Length;
            bank = bound = next;
            return true;
        }

        public void Play()
        {
            if (!isActiveAndEnabled || Running || !Load(bank)) return;
            if (!voices)
            {
                voices = new GameObject("Loop Deck Voices");
                voices.transform.SetParent(transform, false);
            }
            for (int i = 0; i < sources.Length; ++i)
            {
                if (!sources[i]) sources[i] = voices.AddComponent<AudioSource>();
                var voice = sources[i];
                voice.playOnAwake = false;
                voice.loop = true;
                voice.spatialBlend = 0f;
                voice.dopplerLevel = 0f;
                voice.pitch = 1f;
                voice.clip = audioClips[i];
                voice.outputAudioMixerGroup = output;
                voice.priority = 32;
                gain[i] = i < Layers ? 1f : 0f;
                voice.volume = gain[i] * Mathf.Clamp01(volume);
            }
            AudioSettings.GetDSPBufferSize(out int frames, out int buffers);
            double queued = (double)frames * (buffers + 1) / Math.Max(1, AudioSettings.outputSampleRate);
            previousAudioTime = AudioSettings.dspTime;
            ScheduledStart = previousAudioTime + Math.Max(0.1, queued);
            foreach (var voice in sources) voice.PlayScheduled(ScheduledStart);
            Running = true;
        }

        /// 1 = bed. 2 adds kick, 3 adds lead, 4 adds hat.
        public void SetLayers(int count) => Layers = Mathf.Clamp(count, 1, 4);

        public void Stop()
        {
            foreach (var voice in sources)
                if (voice) voice.Stop();
            Running = false;
        }

        void Update()
        {
            if (!Running) return;
            // Follow the audio clock even during an offline capture or a pause.
            double now = AudioSettings.dspTime;
            float elapsed = (float)Math.Max(0.0, now - previousAudioTime);
            previousAudioTime = now;
            if (elapsed == 0f) return;
            float weight = 1f - Mathf.Exp(-elapsed / 0.038f);
            for (int i = 0; i < sources.Length; ++i)
            {
                float target = i < Layers ? 1f : 0f;
                float v = Mathf.Lerp(gain[i], target, weight);
                gain[i] = Mathf.Abs(target - v) < 0.00001f ? target : v;
                if (sources[i]) sources[i].volume = gain[i] * Mathf.Clamp01(volume);
            }
        }
    }

    /// The eight original stored entries, consumed in memory. Never unpack arbitrary paths.
    public static class LoopDeckArchive
    {
        internal static readonly string[] Names = { "bed.wav", "kick.wav", "lead.wav", "hat.wav",
            "mix.wav", "pattern.mid", "pattern.json", "README.md" };
        static readonly uint[] Table = CrcTable();

        static uint[] CrcTable()
        {
            var table = new uint[256];
            for (uint i = 0; i < 256; i++)
            {
                uint value = i;
                for (int j = 0; j < 8; j++)
                    value = (value >> 1) ^ ((value & 1) != 0 ? 0xedb88320u : 0);
                table[i] = value;
            }
            return table;
        }

        static uint U16(byte[] data, int i) => (uint)(data[i] | (data[i + 1] << 8));
        static uint U32(byte[] data, int i) => U16(data, i) | (U16(data, i + 2) << 16);

        static bool Equal(byte[] a, int start, byte[] b, int offset, int count)
        {
            for (int i = 0; i < count; ++i)
                if (a[start + i] != b[offset + i]) return false;
            return true;
        }

        static bool IsPCM(byte[] b, int pos, int length) =>
            length >= 117644 && length <= 1411244 && (length & 1) == 0 &&
            U32(b, pos) == 0x46464952 && U32(b, pos + 4) == length - 8 &&
            U32(b, pos + 8) == 0x45564157 && U32(b, pos + 12) == 0x20746d66 &&
            U32(b, pos + 16) == 16 && U32(b, pos + 20) == 0x00010001 &&
            U32(b, pos + 24) == 44100 && U32(b, pos + 28) == 88200 &&
            U32(b, pos + 32) == 0x00100002 && U32(b, pos + 36) == 0x61746164 &&
            U32(b, pos + 40) == length - 44;

        public static bool Decode(byte[] data, out float[][] pcm)
        {
            pcm = null;
            if (data == null || data.Length < 1024 || data.Length > 8 * 1024 * 1024) return false;
            int end = data.Length - 22;
            if (U32(data, end) != 0x06054b50 || U32(data, end + 4) != 0 ||
                U32(data, end + 8) != 0x00080008 || U16(data, end + 20) != 0 ||
                U32(data, end + 16) > end) return false;
            int directory = (int)U32(data, end + 16);
            if (U32(data, end + 12) != end - directory) return false;
            int entry = 0, central = directory, wavBytes = 0;
            var stems = new float[4][];
            for (int i = 0; i < Names.Length; ++i)
            {
                byte[] name = Encoding.ASCII.GetBytes("LoopDeck/" + Names[i]);
                int start = entry + 30 + name.Length;
                if (start > directory || central + 46 + name.Length > end) return false;
                if (U32(data, entry) != 0x04034b50 || U32(data, central) != 0x02014b50 ||
                    U32(data, central + 42) != entry || U32(data, central + 32) != 0 ||
                    !Equal(data, entry + 4, data, central + 6, 26) ||
                    U32(data, entry + 6) != 0x0800 || U32(data, entry + 26) != name.Length ||
                    !Equal(data, entry + 30, name, 0, name.Length) ||
                    !Equal(data, central + 46, name, 0, name.Length)) return false;
                uint size = U32(data, entry + 18);
                if (size == 0 || size > directory - start || U32(data, entry + 22) != size) return false;
                int length = (int)size;
                uint crc = 0xffffffffu;
                for (int n = start; n < start + length; n++)
                    crc = (crc >> 8) ^ Table[(crc ^ data[n]) & 255];
                if (~crc != U32(data, entry + 14)) return false;
                if (i < 5)
                {
                    if ((wavBytes != 0 && wavBytes != length) || !IsPCM(data, start, length)) return false;
                    wavBytes = length;
                    if (i < 4)
                    {
                        var track = stems[i] = new float[(length - 44) / 2];
                        for (int n = 0; n < track.Length; n++)
                            track[n] = unchecked((short)U16(data, start + 44 + 2 * n)) / 32768f;
                    }
                }
                entry = start + length;
                central += 46 + name.Length;
            }
            if (entry != directory || central != end) return false;
            pcm = stems;
            return true;
        }
    }
}
