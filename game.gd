extends Node3D
const BN = preload("res://scripts/bn.gd")
const Bus = preload("res://scripts/bus.gd")

var bus: CharacterBody3D
var chase: Camera3D
var driver: Camera3D
var hud: Label
var distance := 13.0
var keys := {"left": KEY_A, "right": KEY_D, "gas": KEY_W, "brake": KEY_S,
	"handbrake": KEY_SPACE, "gear": KEY_R, "camera": KEY_C, "zoom": KEY_Z, "menu": KEY_ESCAPE}

func _ready() -> void:
	for action in keys:
		if not InputMap.has_action(action):
			InputMap.add_action(action)
			var e := InputEventKey.new()
			e.physical_keycode = keys[action]
			InputMap.action_add_event(action, e)
	_world()
	bus = Bus.new()
	bus.position = Vector3(-2, 0.1, 280)   # left lane
	add_child(bus)
	chase = Camera3D.new()
	add_child(chase)
	chase.position = bus.position + Vector3(0, 6, distance)
	driver = Camera3D.new()
	driver.position = Vector3(0.6, 2.4, -3.0)
	driver.rotation.x = deg_to_rad(-8)
	driver.fov = 80
	bus.add_child(driver)
	chase.make_current()
	_ui()

func _block(size: Vector3, pos: Vector3, color: Color, solid := false) -> void:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	mesh.material = m
	mi.mesh = mesh
	mi.position = pos
	add_child(mi)
	if solid:
		var body := StaticBody3D.new()
		var cs := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = size
		cs.shape = shape
		body.add_child(cs)
		mi.add_child(body)

func _world() -> void:
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("9fd3f5")
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color.WHITE
	env.environment.ambient_light_energy = 0.5
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, 30, 0)
	add_child(sun)

	_block(Vector3(120, 1, 640), Vector3(0, -0.5, 0), Color("4f9a3a"), true)   # fields
	_block(Vector3(8, 0.04, 620), Vector3(0, 0.02, 0), Color("3b3b3b"))        # road
	for z in range(-300, 300, 12):
		_block(Vector3(0.2, 0.02, 4), Vector3(0, 0.05, z), Color.WHITE)
	_block(Vector3(20, 0.03, 200), Vector3(32, 0.02, 0), Color("3b86b5"))      # canal
	for z in [-310, 310]:
		_block(Vector3(120, 2, 1), Vector3(0, 1, z), Color("8d6e63"), true)
	for x in [-60, 60]:
		_block(Vector3(1, 2, 620), Vector3(x, 1, 0), Color("8d6e63"), true)
	for i in range(40):
		var z := -290.0 + i * 15.0
		var x := -9.0 if i % 2 == 0 else 9.0
		_block(Vector3(0.4, 5, 0.4), Vector3(x, 2.5, z), Color("7a5230"), true) # tree
		_block(Vector3(3, 1.2, 3), Vector3(x, 5.4, z), Color("2e7d32"))
		if i % 4 == 0:
			_block(Vector3(5, 3, 6), Vector3(-17, 1.5, z), Color("d9b38c"), true) # house
			_block(Vector3(6, 0.6, 7), Vector3(-17, 3.3, z), Color("9e3d2f"))

func _ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Label.new()
	hud.position = Vector2(30, 20)
	hud.add_theme_font_override("font", BN.font())
	hud.add_theme_font_size_override("font_size", 34)
	layer.add_child(hud)
	var s := get_viewport().get_visible_rect().size
	_touch(layer, "◀", "left", Vector2(110, s.y - 110))
	_touch(layer, "▶", "right", Vector2(290, s.y - 110))
	_touch(layer, "গ্যাস", "gas", Vector2(s.x - 110, s.y - 110))
	_touch(layer, "ব্রেক", "brake", Vector2(s.x - 290, s.y - 110))
	_touch(layer, "হ্যান্ড\nব্রেক", "handbrake", Vector2(s.x - 110, s.y - 290))
	_touch(layer, "গিয়ার", "gear", Vector2(s.x - 290, s.y - 290))
	_touch(layer, "ক্যামেরা", "camera", Vector2(s.x - 110, 100))
	_touch(layer, "দূরত্ব", "zoom", Vector2(s.x - 290, 100))
	_touch(layer, "মেনু", "menu", Vector2(s.x - 470, 100))

func _touch(layer: Node, text: String, action: String, pos: Vector2) -> void:
	var t := TouchScreenButton.new()
	var shape := RectangleShape2D.new()
	shape.size = Vector2(160, 160)
	t.shape = shape
	t.shape_visible = false
	t.action = action
	t.position = pos
	layer.add_child(t)
	var l := Label.new()
	l.text = text
	l.position = Vector2(-80, -80)
	l.size = Vector2(160, 160)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.add_theme_font_override("font", BN.font())
	l.add_theme_font_size_override("font_size", 32)
	var box := StyleBoxFlat.new()
	box.bg_color = Color(0, 0, 0, 0.45)
	box.set_corner_radius_all(30)
	l.add_theme_stylebox_override("normal", box)
	t.add_child(l)

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("menu"):
		get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
		return
	if Input.is_action_just_pressed("camera"):
		if chase.current:
			driver.make_current()
		else:
			chase.make_current()
	if Input.is_action_just_pressed("zoom"):
		distance = 13.0 if distance >= 20.0 else distance + 3.5
	var target: Vector3 = bus.global_transform * Vector3(0, 6, distance)
	chase.global_position = chase.global_position.lerp(target, minf(5.0 * delta, 1.0))
	chase.look_at(bus.global_position + Vector3(0, 2, 0))
	hud.text = "গতি: %d km/h\nগিয়ার: %s" % [roundi(absf(bus.speed) * 3.6), "R" if bus.reverse else "D"]
