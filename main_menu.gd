extends Control
const BN = preload("res://scripts/bn.gd")

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var t := Theme.new()
	t.default_font = BN.font()
	t.default_font_size = 32
	theme = t

	var bg := ColorRect.new()
	bg.color = Color("0b5d3b")
	add_child(bg)
	bg.set_anchors_and_offsets_preset(PRESET_FULL_RECT)

	var center := CenterContainer.new()
	add_child(center)
	center.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var box := VBoxContainer.new()
	box.custom_minimum_size.x = 520
	center.add_child(box)

	var title := Label.new()
	title.text = "খুলনা থেকে কয়রা\nKHULNA TO KOYRA"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(title)

	var info := Label.new()
	info.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

	_button(box, "খেলুন (Play)", func(): get_tree().change_scene_to_file("res://scenes/game.tscn"))
	for n in ["গ্যারেজ (Garage)", "ম্যাপ (Map)", "সেটিংস (Settings)"]:
		_button(box, n + " - শীঘ্রই", Callable()).disabled = true
	_button(box, "সম্পর্কে (About)", func(): info.text = "পর্যায় ১: পরীক্ষামূলক রাস্তা (আসল মানচিত্র নয়)")
	box.add_child(info)

func _button(parent: Node, text: String, action: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size.y = 72
	if action.is_valid():
		b.pressed.connect(action)
	parent.add_child(b)
	return b
