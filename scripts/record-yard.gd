## Film the extracted Crossroads project in Godot 4.7.2 at 24 fps.
## Starts Main.tscn and sends the solution as keyboard events.
extends SceneTree

var scene
var proof: String
var frame := 0
var step := 0

func _initialize() -> void:
    scene = load("res://Main.tscn").instantiate()
    root.add_child(scene)
    current_scene = scene
    proof = FileAccess.get_file_as_string("res://selected.lurd").strip_edges()
    assert(proof.length() == 24)
    assert(proof == scene.routes[3])
    assert(scene.selected == 3)

func _process(_delta: float) -> bool:
    if frame == 0:
        assert(scene.yard.history.is_empty())
    if frame >= 15 and (frame-15)%7==0 and step < proof.length():
        var dir := "URDL".find(proof[step].to_upper())
        var old := int(scene.yard.pushes)
        for down in [true,false]:
            var event := InputEventKey.new()
            event.keycode = [KEY_UP,KEY_RIGHT,KEY_DOWN,KEY_LEFT][dir]
            event.pressed = down
            root.push_input(event,true)
        assert(old + int(proof[step] in "URDL") == scene.yard.pushes)
        step += 1
        assert(step == scene.yard.history.size())
    if frame == 206:
        assert(scene.yard.complete() and scene.yard.pushes == 3 and scene.yard.history.size() == 24)
        print("QA 24 keyboard steps, 3 pushes, 3 deliveries")
    frame += 1
    return false
