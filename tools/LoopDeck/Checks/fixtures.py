"""Independent, offline fixtures for the three players. No audio is bundled."""
import argparse
import io
from pathlib import Path
import struct
import wave
from zipfile import ZIP_STORED, ZipFile

NAMES = ["LoopDeck/" + name for name in (
    "bed.wav", "kick.wav", "lead.wav", "hat.wav", "mix.wav",
    "pattern.mid", "pattern.json", "README.md")]


def inspect(path):
    if not 1024 <= path.stat().st_size <= 8 * 1024 ** 2:
        raise ValueError("Select an original Loop Deck ZIP export")
    data = path.read_bytes()
    with ZipFile(io.BytesIO(data), "r") as package:
        if package.namelist() != NAMES or package.comment:
            raise ValueError("Expected the original eight files, in export order")
        pcm = []
        offsets = []
        for member in package.infolist():
            if (member.compress_type != ZIP_STORED or member.extra or member.comment or
                    member.file_size != member.compress_size or member.file_size > len(data)):
                raise ValueError("Repacked ZIP")
            raw = package.read(member)
            start = member.header_offset + 30 + len(member.filename)
            if data[start:start + len(raw)] != raw:
                raise ValueError("Unexpected local header")
            offsets.append(start)
            if not member.filename.endswith(".wav"):
                continue
            with wave.open(io.BytesIO(raw)) as stream:
                frames = stream.getnframes()
                if (stream.getframerate(), stream.getnchannels(), stream.getsampwidth(),
                        stream.getcomptype()) != (44100, 1, 2, "NONE"):
                    raise ValueError("Expected signed 16-bit mono at 44.1 kHz")
                if not 58800 <= frames <= 705600 or len(raw) != 44 + 2 * frames:
                    raise ValueError("Unexpected PCM length")
                pcm.append(stream.readframes(frames))
        if len(set(map(len, pcm))) != 1:
            raise ValueError("Stems differ in length")
        for sample in zip(*(struct.iter_unpack("<h", buf) for buf in pcm)):
            if sum(value[0] for value in sample[:4]) != sample[4][0]:
                raise ValueError("Stem sum differs from mix.wav")
    return data, offsets, pcm


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path, help="A new, empty test folder")
    args = parser.parse_args()
    data, offsets, samples = inspect(args.archive)
    args.output.mkdir()

    def write(name, raw):
        target = args.output / name
        with target.open("xb") as file:
            file.write(raw)
        if target.read_bytes() != raw:
            raise IOError("Read-back failed")

    write("Loop.zip", data)
    write("Short.zip", data[:100])
    write("Truncated.zip", data[:-1])

    def altered(name, offset, change_crc=False):
        changed = bytearray(data)
        changed[offset] ^= 1
        if change_crc:
            import zlib
            local = offsets[0] - 30 - len(NAMES[0])
            first = offsets[0]
            central = struct.unpack_from("<I", data, len(data) - 6)[0]
            crc = zlib.crc32(changed[first:first + len(samples[0]) + 44])
            struct.pack_into("<I", changed, local + 14, crc)
            struct.pack_into("<I", changed, central + 16, crc)
        write(name + ".zip", changed)
    altered("Damaged", offsets[1] + 240)
    altered("Rate", offsets[0] + 24, True)
    altered("Stereo", offsets[0] + 22, True)
    altered("Length", offsets[0] + 40, True)
    altered("Name", 30)
    altered("Directory", len(data) - 6)
    altered("Method", 8)
    for count in range(1, 5):
        layers = [struct.iter_unpack("<h", buf) for buf in samples[:count]]
        ref = bytearray()
        for row in zip(*layers):
            ref.extend(struct.pack("<h", sum(value[0] for value in row)))
        write("Ref%d.pcm" % count, ref)
    print("Validated %d samples per track, 4 references, 9 invalid cases" % (len(samples[0]) // 2))


if __name__ == "__main__":
    main()
