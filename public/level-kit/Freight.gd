## Pure 7 by 7 movement rules. No engine nodes, files or persistent state.
extends RefCounted

const OFFSET := [-7, 1, 7, -1]
const PUSH := "URDL"
const WALK := "urdl"

var level := ""
var player := -1
var boxes: Array[int] = []
var goals: Array[int] = []
var history: Array[Vector3i] = []
var pushes := 0
var valid := false
var direction := 2

func _init(code: String) -> void:
    if code.length() != 49:
        return
    for i in 49:
        var c := code[i]
        if not c in "X_obBpP":
            return
        if (i < 7 or i >= 42 or i % 7 == 0 or i % 7 == 6) and c != "X":
            return
        if c in "pP":
            if player >= 0:
                return
            player = i
        if c in "bB":
            boxes.append(i)
        if c in "oPB":
            goals.append(i)
    valid = player >= 0 and boxes.size() in [1, 2, 3] and boxes.size() == goals.size()
    level = code if valid else ""

func filled() -> int:
    var count := 0
    for box in boxes:
        if box in goals:
            count += 1
    return count

func complete() -> bool:
    return valid and filled() == goals.size()

func advance(way: int) -> bool:
    if not valid or way < 0 or way > 3 or complete():
        return false
    var delta: int = OFFSET[way]
    var cell := player + delta
    if level[cell] == "X":
        return false
    var crate := boxes.find(cell)
    if crate >= 0:
        if level[cell + delta] == "X" or cell + delta in boxes:
            return false
        boxes[crate] = cell + delta
        pushes += 1
    history.append(Vector3i(player, direction, crate))
    player = cell
    direction = way
    return true

func reverse() -> bool:
    if history.is_empty():
        return false
    var entry: Vector3i = history.pop_back()
    if entry.z >= 0:
        boxes[entry.z] = player
        pushes -= 1
    player = entry.x
    direction = entry.y
    return true

# Case is checked before moving. This catches stale solutions after edits.
func token(letter: String) -> bool:
    if letter.length() != 1 or not valid:
        return false
    var way := PUSH.find(letter.to_upper())
    if way == -1:
        return false
    var next: int = player + OFFSET[way]
    if letter != (PUSH[way] if next in boxes else WALK[way]):
        return false
    return advance(way)

# A click to walk can move a crate only if that crate was tapped directly.
func walk_to(cell: int) -> String:
    if not valid or complete() or cell < 0 or cell >= 49 or level[cell] == "X":
        return ""
    if cell in boxes:
        var way := OFFSET.find(cell - player)
        return PUSH[way] if way >= 0 else ""
    var queue: Array[int] = [player]
    var paths := {}
    paths[player] = ""
    var head := 0
    while head < queue.size():
        var pos := queue[head]
        head += 1
        if pos == cell:
            return paths[pos]
        for way in 4:
            var dest: int = pos + OFFSET[way]
            if paths.has(dest) or level[dest] == "X" or dest in boxes:
                continue
            paths[dest] = paths[pos] + WALK[way]
            queue.append(dest)
    return ""
