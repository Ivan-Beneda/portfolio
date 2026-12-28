## A playable export from Level Kit. Every route is replayed before use.
## Keep the map and the route strings editable in the Inspector.
extends Control

const Freight = preload("res://Freight.gd")
const YARD = preload("res://classic.webp")
const PARTS = preload("res://pieces.webp")
const PAPER := Color("#fff1cc")
const INK := Color("#183b33")
const PINE := Color("#0b302d")
const SIGNAL := Color("#ac3c24")
const BRASS := Color("#ffd15f")
const CREAM := Color("#fffaf0")

@export var level: String
@export var routes: PackedStringArray
@export var selected := 0
@export var english := false

var yard: Freight
var preview: Freight
var running := false
var walk := ""
var elapsed := 0.0
var muted := false
var reduce := false
var invalid := false
var buttons := {}
var portraits := false
var compact := false
var board := Rect2()
var desk := Vector2.ZERO
var zoom := 1.0
var head := 58.0
var sounds: Array[AudioStreamWAV] = []
var channel := AudioStreamPlayer.new()
var motion := 0.0
var origin := -1
var moved := -1
var jam := 0.0

func local(sk: String, en: String) -> String:
    return en if english else sk

func current() -> Freight:
    return preview if preview != null else yard

func _ready() -> void:
    yard = Freight.new(level)
    invalid = not yard.valid
    if not invalid:
        var verified := PackedStringArray()
        for proof in routes:
            var test := Freight.new(level)
            var okay := proof.length() <= 65536
            if okay:
                for c in proof:
                    if not test.token(c):
                        okay = false
                        break
            if okay and test.complete():
                verified.append(proof)
        routes = verified
    selected = clampi(selected, 0, maxi(0, routes.size() - 1))
    add_child(channel)
    for k in 4:
        sounds.append(impact(k))
    for k in 4:
        control("move" + str(k), action.bind(k))
    control("undo", undo)
    control("restart", restart)
    control("play", watch)
    control("back", leave)
    control("prev", change_route.bind(-1))
    control("next", change_route.bind(1))
    control("sound", sound)
    control("motion", animation)
    control("language", language)
    resized.connect(layout)
    layout()
    refresh()
    set_process(false)

func style(color: Color, stroke: Color = Color.TRANSPARENT) -> StyleBoxFlat:
    var sheet := StyleBoxFlat.new()
    sheet.bg_color = color
    sheet.border_color = stroke
    if stroke.a > 0:
        sheet.set_border_width_all(3)
    sheet.set_corner_radius_all(3)
    sheet.set_content_margin_all(0)
    return sheet

func control(id: String, callback: Callable) -> void:
    var b := Button.new()
    var highlight := id == "play"
    b.name = "Command_" + id
    b.clip_text = true
    b.focus_mode = Control.FOCUS_ALL
    b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
    b.add_theme_stylebox_override("normal", style(SIGNAL if highlight else INK))
    b.add_theme_stylebox_override("hover", style(Color("#842910") if highlight else Color("#145d54")))
    b.add_theme_stylebox_override("pressed", style(Color("#051c1b")))
    b.add_theme_stylebox_override("focus", style(Color.TRANSPARENT, BRASS))
    b.add_theme_stylebox_override("disabled", style(Color("#ddcfad")))
    for name_key in ["font_color","font_pressed_color","font_hover_color","font_focus_color"]:
        b.add_theme_color_override(name_key, CREAM)
    b.add_theme_color_override("font_disabled_color",Color("#675b48"))
    b.pressed.connect(callback)
    buttons[id] = b
    add_child(b)

func slot(id: String, x: float, y: float, w: float, h: float, font_size: int = 17) -> void:
    var b: Button = buttons[id]
    b.add_theme_font_size_override("font_size", maxi(10, roundi(font_size * zoom)))
    b.position = (desk + Vector2(x, y) * zoom).round()
    b.size = (Vector2(w,h)*zoom).round()

func layout() -> void:
    if buttons.is_empty() or size.x < 1 or size.y < 1:
        return
    portraits = size.x < size.y * 1.16
    head = clampf(size.y * 0.078, 34, 65)
    compact = portraits or size.y < 540 or size.x >= size.y*1.95
    if portraits:
        zoom = minf((size.x - 12) / 400.0, (size.y - head - 16) / 642.0)
        desk = Vector2((size.x - 400*zoom)/2, size.y - 6 - 329*zoom)
        var w := minf(size.x - 8, (desk.y - head - 5) * 8 / 7)
        board = Rect2((size.x-w)/2, (head+desk.y-w*0.875)/2, w,w*0.875)
    elif compact:
        zoom = minf((size.x-18)/812, (size.y-head-12)/331)
        desk = Vector2(size.x-405*zoom,head + (size.y-head-329*zoom)/2)
        var w := minf(desk.x-10*zoom,(size.y-head-8*zoom)*8/7)
        board = Rect2((desk.x-w)/2,head+(size.y-head-w*0.875)/2,w,w*0.875)
    else:
        zoom = minf((size.x-28)/1080, (size.y-head-20)/593)
        desk = Vector2(size.x - 410*zoom, head + (size.y-head-593*zoom)/2)
        var w := minf(desk.x - 16*zoom, (size.y-head-12*zoom)*8/7)
        board = Rect2((desk.x-w)/2,head+(size.y-head-w*0.875)/2,w,w*0.875)
    if compact:
        slot("move0",84,69,66,50,24)
        slot("move1",157,125,66,50,24)
        slot("move2",84,125,66,50,24)
        slot("move3",11,125,66,50,24)
        slot("undo",231,69,158,50)
        slot("restart",231,125,158,50)
        slot("prev",11,188,51,44,21)
        slot("next",338,188,51,44,21)
        slot("play",11,239,210,41)
        slot("back",227,239,162,41)
        slot("motion",11,287,156,34,14)
        slot("sound",173,287,144,34,14)
        slot("language",323,287,66,34,14)
    else:
        slot("move0",149,167,102,57,26)
        slot("move1",259,231,102,57,26)
        slot("move2",149,231,102,57,26)
        slot("move3",39,231,102,57,26)
        slot("undo",39,306,153,49)
        slot("restart",208,306,153,49)
        slot("prev",30,397,54,46,22)
        slot("next",316,397,54,46,22)
        slot("play",30,455,196,52)
        slot("back",234,455,136,52)
        slot("motion",30,538,138,39,14)
        slot("sound",175,538,124,39,14)
        slot("language",306,538,64,39,14)
    queue_redraw()

func refresh() -> void:
    for button in buttons.values():
        button.visible = not invalid
    queue_redraw()
    if invalid:
        return
    var g := current()
    var demo := preview != null
    for i in 4:
        var b: Button = buttons["move"+str(i)]
        b.text = ["↑","→","↓","←"][i]
        b.tooltip_text = [local("Hore","Up"),local("Vpravo","Right"),local("Dole","Down"),local("Vľavo","Left")][i]
        b.disabled = demo or g.complete()
    buttons.undo.text = local("Späť","Undo") + "   Z"
    buttons.undo.disabled = demo or g.history.is_empty()
    buttons.restart.text = local("Odznova","Restart") + "   R"
    buttons.restart.disabled = demo
    buttons.play.text = local("Pozrieť trasu","Watch route")
    if demo:
        buttons.play.text = local("Znova","Replay") if g.complete() else (local("Pozastaviť","Pause") if running else local("Pokračovať","Continue"))
    buttons.play.disabled = routes.is_empty()
    buttons.back.text = local("Do hry","Back to play")
    buttons.back.disabled = not demo
    buttons.prev.text = "‹"
    buttons.next.text = "›"
    buttons.prev.tooltip_text = local("Predošlá trasa","Previous route")
    buttons.next.tooltip_text = local("Ďalšia trasa","Next route")
    buttons.prev.disabled = routes.size()<2
    buttons.next.disabled = routes.size()<2
    buttons.sound.text = local("Zvuk ","Sound ") + (local("vyp.","off") if muted else local("zap.","on"))
    buttons.motion.text = local("Pohyb ","Motion ") + (local("vyp.","off") if reduce else local("zap.","on"))
    buttons.language.text = "SK" if english else "EN"

func action(way: int) -> void:
    if invalid or preview != null or yard.complete():
        return
    walk = ""
    var old := yard.player
    if yard.advance(way):
        animate(old)
    else:
        bump()

func animate(old: int) -> void:
    var g := current()
    origin = old
    moved = g.history.back().z
    motion = 0.0 if reduce else 1.0
    jam = 0.0
    sound_at(3 if g.complete() else (1 if moved >= 0 else 0))
    refresh()
    set_process(true)

func bump() -> void:
    jam = 0.17
    sound_at(2)
    set_process(true)
    queue_redraw()

func undo() -> void:
    if preview == null and yard.reverse():
        clear_motion()
        sound_at(0)
        refresh()

func restart() -> void:
    if preview != null:
        return
    yard = Freight.new(level)
    clear_motion()
    refresh()

func clear_motion() -> void:
    walk = ""
    motion = 0
    jam = 0
    elapsed = 0

func watch() -> void:
    if routes.is_empty():
        return
    clear_motion()
    if preview == null or preview.complete():
        preview = Freight.new(level)
        running = not preview.complete()
    else:
        running = not running
    set_process(running)
    refresh()

func leave() -> void:
    if preview == null:
        return
    preview = null
    running = false
    clear_motion()
    refresh()

func change_route(delta: int) -> void:
    if routes.size() > 1:
        var inspecting := preview != null
        leave()
        selected = posmod(selected + delta, routes.size())
        if inspecting:
            watch()
        else:
            refresh()

func language() -> void:
    english = not english
    refresh()

func sound() -> void:
    muted = not muted
    if muted:
        channel.stop()
    else:
        sound_at(0)
    refresh()

func animation() -> void:
    reduce = not reduce
    motion = 0.0
    refresh()

func _input(event: InputEvent) -> void:
    if invalid or not event is InputEventKey or not event.pressed or event.echo or event.alt_pressed or event.ctrl_pressed or event.meta_pressed:
        return
    match event.keycode:
        KEY_UP,KEY_W: action(0)
        KEY_RIGHT,KEY_D: action(1)
        KEY_DOWN,KEY_S: action(2)
        KEY_LEFT,KEY_A: action(3)
        KEY_Z: undo()
        KEY_R: restart()
        KEY_M: sound()
        KEY_ESCAPE: leave()
        KEY_SPACE: watch()
        KEY_Q: change_route(-1)
        KEY_E: change_route(1)
        _: return
    get_viewport().set_input_as_handled()

func _gui_input(event: InputEvent) -> void:
    if invalid or preview != null or yard.complete() or not event is InputEventMouseButton or event.button_index != MOUSE_BUTTON_LEFT or not event.pressed or not board.has_point(event.position):
        return
    var cell: Vector2 = (event.position - board.position)/board.size*8 - Vector2(0.5,0.5)
    var x := floori(cell.x)
    var y := floori(cell.y)
    if x < 1 or x > 5 or y < 1 or y > 5:
        return
    walk = yard.walk_to(y*7+x)
    if walk.is_empty():
        if y*7+x != yard.player:
            bump()
    else:
        elapsed = 0.15
        set_process(true)
    accept_event()

func _process(delta: float) -> void:
    motion = maxf(0,motion-delta*8.0)
    jam = maxf(0,jam-delta)
    if running or not walk.is_empty():
        elapsed += delta
        if elapsed >= (0.32 if running else 0.15):
            elapsed = 0
            var g := current()
            var old := g.player
            var letter: String
            if running:
                letter = routes[selected][g.history.size()]
            else:
                letter = walk[0]
                walk = walk.substr(1)
            if g.token(letter):
                if g.complete():
                    running = false
                    walk = ""
                animate(old)
            else:
                running = false
                walk = ""
                bump()
    queue_redraw()
    if not running and walk.is_empty() and motion == 0 and jam == 0:
        set_process(false)

# Foley only. Low-passed scuffs, a crate sliding to a stop, a blocked
# movement and one inharmonic brass striker for a completed delivery.
func impact(kind: int) -> AudioStreamWAV:
    var wave := AudioStreamWAV.new()
    wave.format = AudioStreamWAV.FORMAT_16_BITS
    wave.mix_rate = 22050
    var noise := RandomNumberGenerator.new()
    noise.seed = 751 + kind
    var data := PackedByteArray()
    var count: int = [3460,5460,3040,15800][kind]
    data.resize(2*count)
    var body := 0.0
    var slow := 0.0
    for i in count:
        var t := float(i)/wave.mix_rate
        body = lerpf(body,noise.randf_range(-1,1),0.17)
        slow = lerpf(slow,body,0.055)
        var value := 0.0
        match kind:
            0:
                # A heel and a quieter toe on the planks.
                value = slow * 1.15 * exp(-38*t) + (body-slow)*0.10*exp(-48*t)
                value += 0.097 * sin(t*TAU*(131-240*t)) * exp(-54*t)
                if t>0.042:
                    var toe := t-0.042
                    value += 0.26*body*minf(1,toe*260)*exp(-45*toe)
            1,3:
                var slide := exp(-90*pow(t-0.079,2.0)) * minf(1,t*48)
                value = (slow*0.52 + body*0.12)*slide
                value += 0.115*sin(t*TAU*(121-74*t))*exp(-25*t)
                if t>=0.117:
                    var knock := t-0.117
                    value += (0.18*sin(knock*TAU*157)+0.40*body)*exp(-39*knock)*minf(1,knock*650)
                if kind==3 and t>=0.148:
                    var a := t-0.148
                    var bell := 0.123*sin(a*TAU*906)*exp(-7*a)
                    bell += 0.065*sin(a*TAU*1457)*exp(-10*a)
                    bell += 0.033*sin(a*TAU*2355)*exp(-19*a)
                    value += (bell + body*0.12*exp(-100*a))*minf(1,a*1400)
            2:
                value = (0.16*sin(t*TAU*93)+slow*0.9)*exp(-33*t)
        var ramp := minf(1,t*360)*minf(1,float(count-i-1)/180.0)
        data.encode_s16(i*2,clampi(roundi(value*25000*ramp),-19500,19500))
    wave.data = data
    return wave

func sound_at(kind: int) -> void:
    if not muted:
        var variation: float = [0.96,1.04,0.93,1.01,0.98][current().history.size()%5]
        channel.pitch_scale = variation if kind==0 else 1.0
        channel.stream = sounds[kind]
        channel.play()

func title_at(text: String, x: float, y: float, w: float, font_size: int, color: Color) -> void:
    var font := ThemeDB.fallback_font
    var sz := maxi(9,roundi(font_size*zoom))
    while font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,sz).x > w*zoom-3 and sz>7:
        sz -= 1
    draw_string(font,(desk+Vector2(x,y)*zoom).round(),text,HORIZONTAL_ALIGNMENT_CENTER,w*zoom,sz,color)

func rule(y: float) -> void:
    draw_dashed_line(desk + Vector2(20,y)*zoom,desk+Vector2(380,y)*zoom,Color("#a48e67"),1.0,5.0)

func _draw() -> void:
    draw_rect(Rect2(Vector2.ZERO,size),PINE)
    var font := ThemeDB.fallback_font
    if invalid:
        draw_string(font,Vector2(0,size.y/2),local("Skontroluj mapu v editore.","Check the map in the editor."),HORIZONTAL_ALIGNMENT_CENTER,size.x,18,PAPER)
        return
    var g := current()
    var done := g.complete()
    var title := local("LESNÁ DRÁHA","TIMBER LINE")
    var stamp := local("NÁKLADNÝ LIST","FREIGHT WAYBILL")
    if preview != null:
        stamp = local("ZÁZNAM","REPLAY")
    if done:
        stamp = local("DORUČENÉ","DELIVERED") if preview == null else local("KONIEC ZÁZNAMU","REPLAY COMPLETE")
    draw_rect(Rect2(0,0,size.x,head),Color("#092522"))
    draw_rect(Rect2(0,head-3,size.x,3),BRASS)
    draw_string(font,Vector2(14,head*0.64),title,HORIZONTAL_ALIGNMENT_LEFT,size.x/2-14,mini(28,mini(roundi(head*0.39),floori(size.x/19))),CREAM)
    draw_string(font,Vector2(size.x/2,head*0.64),stamp,HORIZONTAL_ALIGNMENT_RIGHT,size.x/2-14,mini(24,mini(roundi(head*0.31),floori(size.x/24))),BRASS)
    var shake := sin(jam*90)*jam*12 if jam>0 and not reduce else 0.0
    var frame := Rect2(board.position+Vector2(shake,0),board.size)
    draw_texture_rect(YARD,frame,false)
    var pitch := board.size/8
    for goal in g.goals:
        piece(frame,goal,14)
    for i in 49:
        if i >= 8 and i <= 40 and i%7 in [1,2,3,4,5] and level[i]=="X":
            piece(frame,i,17)
    var progress := motion*motion
    var delta := (centre(g.player)-centre(origin))*progress if motion>0 else Vector2.ZERO
    for k in g.boxes.size():
        var pos := g.boxes[k]
        var off := delta if k==moved else Vector2.ZERO
        var here := frame.position+pitch*(centre(pos)-off)
        draw_rect(Rect2(here-pitch*Vector2(0.39,0.28),pitch*Vector2(0.86,0.75)),Color("#34160866"))
        piece(frame,pos,11 if pos in g.goals else 8,off)
    var foot := frame.position+pitch*(centre(g.player)-delta+Vector2(0,0.24))
    draw_circle(foot,pitch.y*0.32,Color("#34160870"))
    piece(frame,g.player,g.direction+(4 if moved>=0 and motion>0 else 0),delta)
    if done:
        draw_rect(Rect2(frame.position,frame.size),BRASS,false,3)
    var ticket_h := 329 if compact else 593
    draw_rect(Rect2(desk,Vector2(400,ticket_h)*zoom),PAPER)
    for x in [0,400]:
        draw_circle(desk+Vector2(x,181 if compact else 376)*zoom,7*zoom,PINE)
    if not compact:
        title_at(local("ZASUŇ DEBNY NA ZNAČKY","PUSH THE CRATES ONTO +"),20,38,360,21,INK)
        rule(53)
        rule(143)
        title_at(local("WASD alebo šípky","WASD or arrows"),18,377,364,14,INK)
    var lab := [local("Kroky","Steps"),local("Posuny","Pushes"),local("V cieli","Delivered")]
    var val := [str(g.history.size()),str(g.pushes),str(g.filled())+" / "+str(g.goals.size())]
    for i in 3:
        var anchor := 10.0 + i * 127
        title_at(lab[i],anchor,21 if compact else 81,126,15,INK)
        title_at(val[i],anchor,53 if compact else 120,126,31,SIGNAL if i==2 else INK)
    var brief := local("Bez záznamu","No recording")
    if routes.size():
        var trace: String = routes[selected]
        var count := 0
        for c in trace:
            if c in "URDL":
                count += 1
        brief = "%d/%d  ·  %d %s  ·  %d %s" % [selected+1,routes.size(),trace.length(),local("krok.","steps"),count,local("pos.","pushes")]
    title_at(brief,64 if compact else 87,216 if compact else 426,272 if compact else 226,16,INK)
    if not compact:
        rule(522)

func centre(i: int) -> Vector2:
    return Vector2(i%7+1,floori(i/7.0)+1)

func piece(frame: Rect2, i: int, slot_number: int, offset: Vector2 = Vector2.ZERO) -> void:
    var pitch := frame.size/8
    var dest := Rect2(frame.position+(centre(i)-offset-Vector2(0.875,1.07))*pitch,1.75*pitch)
    var tile := PARTS.get_size()/6
    var src := Rect2(Vector2(slot_number%6,floori(slot_number/6.0))*tile,tile)
    draw_texture_rect_region(PARTS,dest,src)
