extends CharacterBody3D
const BN = preload("res://scripts/bn.gd")

const MAX_SPEED := 20.0   # metres per second (72 km/h)
const MAX_REVERSE := 5.0
const WHEELBASE := 5.5

var speed := 0.0
var steer := 0.0
var reverse := false
var wheel: Node3D
var brake_mat: StandardMaterial3D

func _ready() -> void:
	var shape := CollisionShape3D.new()
	var b := BoxShape3D.new()
	b.size = Vector3(2.6, 3.0, 9.0)
	shape.shape = b
	shape.position.y = 1.5
	add_child(shape)
	_build()

func _mat(c: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	return m

func _box(size: Vector3, pos: Vector3, m: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mi.mesh = mesh
	mi.material_override = m
	mi.position = pos
	add_child(mi)
	return mi

func _build() -> void:
	# Front of the bus points to -Z. +X is the right side (driver's side).
	var red := _mat(Color("c0392b"))
	var cream := _mat(Color("f1e3b0"))
	var dark := _mat(Color("222222"))
	var seat := _mat(Color("1f4e8c"))
	brake_mat = _mat(Color("550000"))
	_box(Vector3(2.6, 0.2, 9), Vector3(0, 0.8, 0), dark)          # floor
	_box(Vector3(2.6, 0.2, 9), Vector3(0, 3.1, 0), cream)         # roof
	_box(Vector3(0.1, 1.0, 9), Vector3(1.25, 1.4, 0), red)        # right wall
	_box(Vector3(0.1, 1.0, 6.8), Vector3(-1.25, 1.4, 1.1), red)   # left wall (door gap at front)
	_box(Vector3(2.6, 0.7, 0.1), Vector3(0, 1.25, -4.5), red)     # front
	_box(Vector3(2.6, 2.1, 0.1), Vector3(0, 1.95, 4.5), red)      # back
	for z in [-4.45, -2.3, -0.6, 1.1, 2.8, 4.45]:
		for x in [-1.25, 1.25]:
			_box(Vector3(0.1, 1.2, 0.12), Vector3(x, 2.45, z), cream)
	for z in [-1.8, -0.6, 0.6, 1.8, 3.0]:
		for x in [-0.75, 0.75]:
			_box(Vector3(0.8, 0.15, 0.5), Vector3(x, 1.3, z), seat)
			_box(Vector3(0.8, 0.8, 0.12), Vector3(x, 1.7, z + 0.3), seat)
	_box(Vector3(0.7, 0.15, 0.6), Vector3(0.6, 1.4, -3.1), seat)  # driver seat
	_box(Vector3(2.4, 0.3, 0.45), Vector3(0, 1.6, -4.2), dark)    # dashboard

	wheel = Node3D.new()
	wheel.position = Vector3(0.6, 1.85, -3.8)
	wheel.rotation.x = deg_to_rad(65)
	add_child(wheel)
	var ring := MeshInstance3D.new()
	var torus := TorusMesh.new()
	torus.inner_radius = 0.25
	torus.outer_radius = 0.3
	ring.mesh = torus
	ring.material_override = dark
	wheel.add_child(ring)
	var spoke := MeshInstance3D.new()
	var sm := BoxMesh.new()
	sm.size = Vector3(0.52, 0.04, 0.05)
	spoke.mesh = sm
	spoke.material_override = dark
	wheel.add_child(spoke)

	var tyre := CylinderMesh.new()
	tyre.top_radius = 0.5
	tyre.bottom_radius = 0.5
	tyre.height = 0.35
	for x in [-1.2, 1.2]:
		for z in [-3.0, 2.8]:
			var w := MeshInstance3D.new()
			w.mesh = tyre
			w.material_override = dark
			w.position = Vector3(x, 0.5, z)
			w.rotation.z = PI / 2
			add_child(w)
	for x in [-0.9, 0.9]:
		_box(Vector3(0.4, 0.25, 0.05), Vector3(x, 1.2, -4.57), _mat(Color("fff6c0")))
		_box(Vector3(0.3, 0.25, 0.05), Vector3(x, 1.2, 4.57), brake_mat)
	_board(Vector3(0, 3.1, -4.56), PI)
	_board(Vector3(0, 2.6, 4.56), 0.0)

func _board(pos: Vector3, yaw: float) -> void:
	var l := Label3D.new()
	l.text = "খুলনা - কয়রা"
	l.font = BN.font()
	l.font_size = 64
	l.pixel_size = 0.005
	l.modulate = Color.BLACK
	l.outline_modulate = Color.YELLOW
	l.outline_size = 24
	l.position = pos
	l.rotation.y = yaw
	add_child(l)

func _physics_process(delta: float) -> void:
	var gas := Input.get_action_strength("gas")
	var braking := Input.is_action_pressed("brake")
	var hand := Input.is_action_pressed("handbrake")
	if Input.is_action_just_pressed("gear") and absf(speed) < 0.5:
		reverse = not reverse

	var direction := -1.0 if reverse else 1.0
	var limit := MAX_REVERSE if reverse else MAX_SPEED
	if braking or hand:
		speed = move_toward(speed, 0.0, (12.0 if hand else 8.0) * delta)
	elif gas > 0.0:
		speed = move_toward(speed, limit * direction, 3.5 * gas * delta)
	else:
		speed = move_toward(speed, 0.0, 1.2 * delta)
	brake_mat.albedo_color = Color.RED if braking or hand else Color("550000")

	steer = move_toward(steer, Input.get_axis("left", "right"), 2.0 * delta)
	var angle := steer * deg_to_rad(32) / (1.0 + absf(speed) * 0.06)
	rotate_y(-speed / WHEELBASE * tan(angle) * delta)
	wheel.rotation.y = -steer * 2.0

	var forward := -global_transform.basis.z
	velocity.x = forward.x * speed
	velocity.z = forward.z * speed
	velocity.y = 0.0 if is_on_floor() else velocity.y - 9.8 * delta
	move_and_slide()
	if is_on_wall():
		speed = get_real_velocity().dot(forward)
