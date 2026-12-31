extends RefCounted
# Uses the phone's own Bangla font, so no font file is needed.
static func font() -> SystemFont:
	var f := SystemFont.new()
	f.font_names = PackedStringArray(["Noto Sans Bengali", "Nirmala UI", "Vrinda", "sans-serif"])
	return f
