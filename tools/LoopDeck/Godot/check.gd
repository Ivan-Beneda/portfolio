## godot --headless --path Godot --script check.gd -- <absolute fixture folder>
extends SceneTree

const Player = preload("loop_deck.gd")
const BROKEN := ["Short", "Truncated", "Damaged", "Rate", "Stereo", "Length", "Name", "Directory", "Method"]
var checks := 0
var peak := 0.0
var frames := 0


func _initialize() -> void:
    run.call_deferred()


func expect(condition: bool, label: String) -> void:
    if not condition:
        printerr("FAILED: ", label)
        quit(1)
        assert(condition)
    checks += 1


func run() -> void:
    var args := OS.get_cmdline_user_args()
    if args.size() != 1:
        printerr("Pass the folder produced by fixtures.py after --")
        quit(2)
        return
    var folder := args[0]
    var player := Player.new()
    root.add_child(player)
    var start := Time.get_ticks_usec()
    expect(player.load_bank(folder.path_join("Loop.zip")), "valid bank")
    var elapsed := (Time.get_ticks_usec() - start) / 1000.0
    var group := player.stream as AudioStreamSynchronized
    expect(group and group.stream_count == 4, "four stems")
    var samples := (group.get_sync_stream(0) as AudioStreamWAV).loop_end
    for i in 4:
        var stem := group.get_sync_stream(i) as AudioStreamWAV
        expect(stem.loop_end == samples and stem.loop_begin == 0, "aligned loop region")
        expect(stem.loop_mode == AudioStreamWAV.LOOP_FORWARD, "loop forward")
    for label in BROKEN:
        expect(not player.load_bank(folder.path_join(label + ".zip")), label)
        expect(player.stream == group, "bank retained")

    for layers in range(1, 5):
        player.set_layers(layers)
        var ref := AudioStreamWAV.new()
        ref.format = AudioStreamWAV.FORMAT_16_BITS
        ref.mix_rate = 44100
        var raw := FileAccess.get_file_as_bytes(folder.path_join("Ref%d.pcm" % layers))
        expect(raw.size() == samples * 2, "independent reference")
        # A continuous file has no engine loop points, so this also checks both joins.
        ref.data = raw + raw + raw
        var live := group.instantiate_playback()
        var reference := ref.instantiate_playback()
        live.start(0.0)
        reference.start(0.0)
        var remain := ceili((2 * samples + 113) * AudioServer.get_mix_rate() / 44100.0)
        while remain > 0:
            var size := mini(remain, 479)
            var mix := live.mix_audio(1.0, size)
            var control := reference.mix_audio(1.0, size)
            expect(mix.size() == size and control.size() == size, "complete buffer")
            for n in size:
                var difference := (mix[n] - control[n]).abs()
                peak = maxf(peak, maxf(difference.x, difference.y))
            remain -= size
            frames += size
        expect(live.is_playing(), "loop survives two wraps")
        live.stop()
        reference.stop()
    expect(peak < 0.0001, "mix error " + str(peak))

    player.set_layers(0)
    player.play()
    await process_frame
    var engine := player.get_stream_playback()
    expect(engine != null and player.playing, "player started")
    for count in [3, 1, 5, 2, 4]:
        player.set_layers(count)
        for t in range(34):
            player._process(0.02)
        for i in 4:
            var expected := 1.0 if i < clampi(count, 1, 4) else 0.0
            expect(absf(db_to_linear(group.get_sync_stream_volume(i)) - expected) < 0.0001, "gain")
        expect(player.get_stream_playback() == engine, "no restart")
        await process_frame
    player.stop()
    engine = null
    player.stream = null
    player.queue_free()
    # Let the output driver release the final playback before the tree quits.
    await create_timer(0.35).timeout
    print("LOOP_DECK_GODOT_OK checks=", checks, " frames=", frames, " samples=", samples,
        " max_error=", "%.9f" % peak, " rate=", AudioServer.get_mix_rate(), " load_ms=", elapsed)
    quit(0)
