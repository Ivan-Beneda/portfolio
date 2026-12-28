## Attach to an AudioStreamPlayer. Select an unchanged Loop Deck ZIP export.
## Levels 1..4 add bed, kick, lead and hat without restarting the shared clock.
extends AudioStreamPlayer

@export_file("*.zip") var bank: String
@export_range(1, 4) var initial_layers: int = 1
@export var start_on_ready := true

const RATE := 44100
const MAX_BYTES := 8 * 1024 * 1024
const FILES := ["bed.wav", "kick.wav", "lead.wav", "hat.wav", "mix.wav",
    "pattern.mid", "pattern.json", "README.md"]
const SILENT_DB := -144.0

var _group: AudioStreamSynchronized
var _gains := PackedFloat32Array([0.0, 0.0, 0.0, 0.0])
var _layers := 1


func _ready() -> void:
    set_process(false)
    _layers = clampi(initial_layers, 1, 4)
    if not bank.is_empty():
        if not load_bank(bank):
            push_error("Choose a Loop Deck ZIP as downloaded, without repacking.")
        elif start_on_ready:
            play()


## The original player continues if the new bank cannot be read.
## Use this during scene loading, not in _process.
func load_bank(path: String) -> bool:
    if not FileAccess.file_exists(path):
        return false
    var file := FileAccess.open(path, FileAccess.READ)
    if not file or file.get_length() < 1024 or file.get_length() > MAX_BYTES:
        return false
    var data := file.get_buffer(file.get_length())
    file.close()
    var next := decode(data)
    if not next:
        return false
    var resume := playing
    stop()
    playback_type = AudioServer.PLAYBACK_TYPE_STREAM
    _group = next
    stream = _group
    bank = path
    _apply(1.0)
    if resume:
        play()
    return true


func set_layers(count: int) -> void:
    _layers = clampi(count, 1, 4)
    if not _group:
        return
    if playing:
        set_process(true)
    else:
        _apply(1.0)


func _process(delta: float) -> void:
    _apply(1.0 - exp(-delta / 0.038) if playing else 1.0)


func _apply(weight: float) -> void:
    var moving := false
    for i in range(4):
        var target := 1.0 if i < _layers else 0.0
        var gain := lerpf(_gains[i], target, weight)
        if absf(gain - target) < 0.00001:
            gain = target
        else:
            moving = true
        _gains[i] = gain
        _group.set_sync_stream_volume(i, linear_to_db(gain) if gain > 0.0 else SILENT_DB)
    set_process(moving)


## The exporter writes eight fixed, uncompressed entries. Decode the four WAVs
## directly from memory. Never extract paths or load the embedded JSON or MIDI.
static func decode(data: PackedByteArray) -> AudioStreamSynchronized:
    var end := data.size() - 22
    if end < 1002 or data.size() > MAX_BYTES or data.decode_u32(end) != 0x06054b50:
        return null
    if data.decode_u32(end + 4) != 0 or data.decode_u32(end + 8) != 0x00080008 or data.decode_u16(end + 20) != 0:
        return null
    var directory := data.decode_u32(end + 16)
    if directory + data.decode_u32(end + 12) != end:
        return null
    var central := directory
    var entry := 0
    var bytes := 0
    var group := AudioStreamSynchronized.new()
    group.stream_count = 4
    var table := _crc_table()
    for i in FILES.size():
        var name := ("LoopDeck/" + String(FILES[i])).to_ascii_buffer()
        var start := entry + 30 + name.size()
        if start > directory or central + 46 + name.size() > end:
            return null
        if data.decode_u32(entry) != 0x04034b50 or data.decode_u32(central) != 0x02014b50:
            return null
        if data.decode_u32(central + 42) != entry or data.decode_u32(central + 32) != 0:
            return null
        if data.slice(entry + 4, entry + 30) != data.slice(central + 6, central + 32):
            return null
        if data.decode_u32(entry + 6) != 0x0800 or data.decode_u32(entry + 26) != name.size():
            return null
        if data.slice(entry + 30, start) != name or data.slice(central + 46, central + 46 + name.size()) != name:
            return null
        var length := data.decode_u32(entry + 18)
        if length == 0 or length != data.decode_u32(entry + 22) or start + length > directory:
            return null
        var crc := 0xffffffff
        for n in range(start, start + length):
            crc = (crc >> 8) ^ table[(crc ^ data[n]) & 255]
        if (crc ^ 0xffffffff) != data.decode_u32(entry + 14):
            return null
        if i < 5:
            if not _pcm(data, start, length) or (bytes and bytes != length):
                return null
            bytes = length
            if i < 4:
                var sample := AudioStreamWAV.new()
                sample.format = AudioStreamWAV.FORMAT_16_BITS
                sample.stereo = false
                sample.mix_rate = RATE
                # The mixer can read the sample directly on the loop boundary.
                # A guard frame makes that sample equal the start of the next cycle.
                var pcm := data.slice(start + 44, start + length)
                pcm.append_array(pcm.slice(0, 2))
                sample.data = pcm
                sample.loop_begin = 0
                sample.loop_end = (length - 44) >> 1
                sample.loop_mode = AudioStreamWAV.LOOP_FORWARD
                group.set_sync_stream(i, sample)
        entry = start + length
        central += 46 + name.size()
    return group if entry == directory and central == end else null


static func _pcm(data: PackedByteArray, pos: int, length: int) -> bool:
    if length < 117644 or length > 1411244 or (length & 1):
        return false
    return (data.decode_u32(pos) == 0x46464952
        and data.decode_u32(pos + 4) == length - 8
        and data.decode_u32(pos + 8) == 0x45564157
        and data.decode_u32(pos + 12) == 0x20746d66
        and data.decode_u32(pos + 16) == 16
        and data.decode_u32(pos + 20) == 0x00010001
        and data.decode_u32(pos + 24) == RATE
        and data.decode_u32(pos + 28) == RATE * 2
        and data.decode_u32(pos + 32) == 0x00100002
        and data.decode_u32(pos + 36) == 0x61746164
        and data.decode_u32(pos + 40) == length - 44)


static func _crc_table() -> PackedInt64Array:
    var table := PackedInt64Array()
    for i in 256:
        var v: int = i
        for bit in 8:
            v = (v >> 1) ^ (0xedb88320 if (v & 1) else 0)
        table.append(v)
    return table
