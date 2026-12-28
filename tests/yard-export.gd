## Run with the Godot console in an extracted Level Kit project, after --import.
## --headless --path <folder> --script <absolute path to this file>
## For off-screen rendering with a video driver, append -- <empty output folder>.
extends SceneTree

var checks := 0
var bad := 0
var captured := 0
var scene

func check(ok: bool, label: String) -> void:
    checks += 1
    if not ok:
        bad += 1
        printerr("FAILED: ", label)

func _initialize() -> void:
    run.call_deferred()

func key(k: Key) -> void:
    for down in [true,false]:
        var event := InputEventKey.new()
        event.keycode = k
        event.pressed = down
        root.push_input(event,true)

func photo(label: String) -> void:
    var args := OS.get_cmdline_user_args()
    if args.is_empty() or DisplayServer.get_name() == "headless":
        return
    await process_frame
    await RenderingServer.frame_post_draw
    var image := root.get_texture().get_image()
    var path := args[0].path_join(label + ".png")
    check(image != null and not image.is_empty() and not FileAccess.file_exists(path) and image.save_png(path)==OK, "capture "+label)
    captured += 1

func run() -> void:
    var resource := load("res://Main.tscn")
    if resource == null:
        quit(1)
        return
    scene = resource.instantiate()
    root.add_child(scene)
    current_scene = scene
    await process_frame
    check(scene.yard.valid, "a valid grid")
    check(scene.routes.size()>=1, "verified solutions exist")
    var start := int(scene.yard.player)
    var boxes: Array = scene.yard.boxes.duplicate()
    var file := FileAccess.get_file_as_string("res://selected.lurd").strip_edges()
    check(file==scene.routes[scene.selected], "exported selection")
    var entry := int(scene.selected)
    await photo("opening")
    if file.length() > 0:
        var first := "URDL".find(file[0].to_upper())
        key([KEY_UP,KEY_RIGHT,KEY_DOWN,KEY_LEFT][first])
        check(scene.yard.history.size()==1,"arrow moves in live scene")
        var held := int(scene.yard.player)
        key(KEY_SPACE)
        check(scene.preview!=null and scene.running,"watch")
        key(KEY_SPACE)
        check(not scene.running,"pause")
        key(KEY_Q)
        if scene.routes.size()>1:
            check(scene.selected==posmod(entry-1,scene.routes.size()),"select previous")
            key(KEY_E)
        key(KEY_ESCAPE)
        check(scene.yard.player==held and scene.preview==null,"recover player's progress")
        key(KEY_Z)
        check(scene.yard.player==start and scene.yard.boxes==boxes,"undo")
        var aim: Vector2 = scene.board.position+scene.centre(held)*scene.board.size/8
        var click := InputEventMouseButton.new()
        click.button_index=MOUSE_BUTTON_LEFT
        click.position=aim
        click.pressed=true
        root.push_input(click,true)
        click.pressed=false
        root.push_input(click,true)
        scene._process(0.4)
        check(scene.yard.player==held,"click a tile")
        key(KEY_R)
        check(scene.yard.player==start and scene.yard.history.size()==0,"restart")
    for n in scene.routes.size():
        scene.selected = n
        var solution: String = scene.routes[n]
        var filename := "res://routes/route-%02d.lurd" % (n+1)
        check(FileAccess.get_file_as_string(filename).strip_edges()==solution,"code matches LURD "+str(n))
        key(KEY_SPACE)
        for k in solution.length():
            scene._process(0.36)
            check(scene.preview.history.size()==k+1,"replay "+str(k))
        scene._process(0.36)
        check(scene.preview.complete() and not scene.running,"automatic completion")
        key(KEY_ESCAPE)
        check(scene.yard.history.size()==0,"preview left the manual run untouched")
        for letter in solution:
            var i := "URDL".find(letter.to_upper())
            key([KEY_W,KEY_D,KEY_S,KEY_A][i])
        check(scene.yard.complete() and scene.yard.history.size()==solution.length(),"keyboard completion")
        scene._process(0.2)
        if n==0:
            await photo("solved")
        for _undo in scene.yard.history.size():
            key(KEY_Z)
        check(scene.yard.boxes==boxes and scene.yard.player==start and scene.yard.pushes==0,"undo all")
    var original: bool=scene.english
    scene.buttons.language.emit_signal("pressed")
    check(scene.english!=original,"language")
    key(KEY_M)
    check(scene.muted,"sound")
    scene.buttons.motion.emit_signal("pressed")
    check(scene.reduce,"reduced animation")
    for dims in [Vector2i(320,568),Vector2i(390,844),Vector2i(1024,768),Vector2i(1366,768),Vector2i(1920,1080),Vector2i(844,390),Vector2i(1280,1024)]:
        root.size=dims
        await process_frame
        await process_frame
        check(scene.size==Vector2(dims),"viewport "+str(dims))
        var bounds := Rect2(Vector2.ZERO,Vector2(dims))
        var rects: Array[Rect2]=[]
        for b in scene.buttons.values():
            var area: Rect2=b.get_rect()
            check(bounds.encloses(area), "button in window "+str(dims)+str(b.name))
            check(not area.intersects(scene.board),"button clear of map")
            for previous in rects:
                check(not previous.intersects(area), "controls do not overlap "+str(dims))
            rects.append(area)
        if dims.x in [320,390,1366,844]:
            await photo("size-"+str(dims.x))
    print("QA checks ",checks," failures ",bad," routes ",scene.routes.size()," captures ",captured)
    quit(1 if bad else 0)
