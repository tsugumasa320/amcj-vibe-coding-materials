{
	"patcher" : 	{
		"fileversion" : 1,
		"appversion" : 		{
			"major" : 9,
			"minor" : 0,
			"revision" : 3,
			"architecture" : "x64",
			"modernui" : 1
		}
,
		"classnamespace" : "box",
		"rect" : [ 0.0, 0.0, 1000.0, 700.0 ],
		"gridsize" : [ 15.0, 15.0 ],
		"boxes" : [ 			{
				"box" : 				{
					"id" : "obj-25",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 93.0, 597.0, 50.0, 22.0 ],
					"text" : "1000."
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-23",
					"maxclass" : "newobj",
					"numinlets" : 6,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 124.0, 556.0, 113.0, 22.0 ],
					"text" : "scale 0. 1. 10 1000."
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-22",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "float" ],
					"patching_rect" : [ 508.0, 227.0, 40.0, 22.0 ],
					"text" : "* 500."
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-21",
					"maxclass" : "number",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "bang" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 305.0, 162.0, 50.0, 22.0 ]
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-19",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 305.0, 191.0, 88.0, 22.0 ],
					"text" : "expr 60000/$i1"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-18",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 0,
					"patching_rect" : [ 261.0, 597.0, 49.0, 22.0 ],
					"text" : "noteout"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-17",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "int", "int" ],
					"patching_rect" : [ 261.0, 519.0, 59.0, 22.0 ],
					"text" : "unpack i i"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-16",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 2,
					"outlettype" : [ "float", "float" ],
					"patching_rect" : [ 261.0, 556.0, 85.0, 22.0 ],
					"text" : "makenote 100"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-15",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 363.0, 585.0, 231.0, 22.0 ],
					"text" : "62 100 0.8"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-13",
					"maxclass" : "toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 261.0, 161.0, 24.0, 24.0 ],
					"svg" : ""
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-11",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ],
					"patching_rect" : [ 261.0, 231.0, 63.0, 22.0 ],
					"text" : "metro 500"
				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-10",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 261.0, 266.0, 444.0, 241.0 ],
					"textfile" : 					{
						"text" : "/*\nAMCJ 16-Step MIDI Sequencer\n派手で実用的なMIDIステップシーケンサー\n*/\n\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\n// シーケンサーデータ\nvar steps = [];\nvar current_step = 0;\nvar num_steps = 16;\n\n// 設定\nvar _animate = 1;\nvar _show_values = 1;\nvar _default_note = 60; // C4\nvar _min_note = 48; // C3\nvar _max_note = 84; // C6\n\n// アニメーション\nvar pulse_phase = 0;\nvar glow_phase = 0;\n\n// UI状態\nvar hover_step = -1;\nvar dragging_step = -1;\nvar drag_mode = \"\"; // \"pitch\" or \"velocity\"\n\n// 初期化\nfunction init_steps() {\n\tsteps = [];\n\tfor (var i = 0; i < num_steps; i++) {\n\t\tsteps.push({\n\t\t\tactive: false,\n\t\t\tnote: _default_note,\n\t\t\tvelocity: 100,\n\t\t\tduration: 0.8\n\t\t});\n\t}\n}\n\ninit_steps();\n\nfunction paint() {\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\t\n\t// 背景\n\tmgraphics.set_source_rgba(0.05, 0.05, 0.1, 1);\n\tmgraphics.rectangle(0, 0, width, height);\n\tmgraphics.fill();\n\t\n\t// アニメーション更新\n\tpulse_phase += 0.15;\n\tglow_phase += 0.1;\n\t\n\t// レイアウト計算\n\tvar margin = 10;\n\tvar button_area_height = height * 0.3;\n\tvar bar_area_height = height - button_area_height - margin * 3;\n\t\n\tvar cols = 8;\n\tvar rows = 2;\n\tvar button_width = (width - margin * (cols + 1)) / cols;\n\tvar button_height = (button_area_height - margin * (rows + 1)) / rows;\n\tvar button_size = Math.min(button_width, button_height);\n\t\n\tvar bar_width = (width - margin * (num_steps + 1)) / num_steps;\n\tvar bar_area_y = button_area_height + margin * 2;\n\t\n\t// ステップボタンを描画\n\tfor (var i = 0; i < num_steps; i++) {\n\t\tvar row = Math.floor(i / cols);\n\t\tvar col = i % cols;\n\t\tvar x = margin + col * (button_size + margin);\n\t\tvar y = margin + row * (button_size + margin);\n\t\t\n\t\tdrawStepButton(i, x, y, button_size, steps[i]);\n\t}\n\t\n\t// ピッチ/ベロシティバーを描画\n\tfor (var i = 0; i < num_steps; i++) {\n\t\tvar x = margin + i * (bar_width + margin);\n\t\tdrawPitchVelocityBar(i, x, bar_area_y, bar_width, bar_area_height, steps[i]);\n\t}\n}\n\nfunction drawStepButton(index, x, y, size, step) {\n\tvar cx = x + size * 0.5;\n\tvar cy = y + size * 0.5;\n\tvar radius = size * 0.4;\n\t\n\tvar is_current = (index === current_step);\n\tvar is_hover = (index === hover_step);\n\t\n\t// 現在ステップのパルス\n\tvar pulse = 1.0;\n\tif (is_current && _animate) {\n\t\tpulse = 1.0 + Math.sin(pulse_phase) * 0.15;\n\t}\n\t\n\t// 色の計算\n\tvar hue = step.note / (_max_note - _min_note);\n\tvar color = hsvToRgb(hue * 0.7, 0.8, 1.0);\n\t\n\tif (step.active) {\n\t\t// アクティブステップ - グロー効果\n\t\tfor (var i = 3; i >= 1; i--) {\n\t\t\tvar glow_radius = radius * (1.0 + i * 0.15) * pulse;\n\t\t\tvar glow_alpha = 0.2 / i;\n\t\t\tif (is_current) glow_alpha *= 1.5;\n\t\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], glow_alpha);\n\t\t\tmgraphics.ellipse(cx - glow_radius, cy - glow_radius, glow_radius * 2, glow_radius * 2);\n\t\t\tmgraphics.fill();\n\t\t}\n\t\t\n\t\t// ボタン本体\n\t\tmgraphics.set_source_rgba(color[0] * 0.6, color[1] * 0.6, color[2] * 0.6, 1);\n\t\tmgraphics.ellipse(cx - radius * pulse, cy - radius * pulse, radius * 2 * pulse, radius * 2 * pulse);\n\t\tmgraphics.fill();\n\t\t\n\t\t// 内側の明るい円\n\t\tvar inner_radius = radius * 0.7 * pulse;\n\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\t\tmgraphics.ellipse(cx - inner_radius, cy - inner_radius, inner_radius * 2, inner_radius * 2);\n\t\tmgraphics.fill();\n\t\t\n\t\t// ハイライト\n\t\tmgraphics.set_source_rgba(1, 1, 1, 0.4);\n\t\tmgraphics.arc(cx, cy - radius * 0.2, radius * 0.5, Math.PI * 1.2, Math.PI * 1.8);\n\t\tmgraphics.set_line_width(radius * 0.3);\n\t\tmgraphics.stroke();\n\t\t\n\t} else {\n\t\t// 非アクティブステップ - 暗い\n\t\tmgraphics.set_source_rgba(0.15, 0.15, 0.2, 1);\n\t\tmgraphics.ellipse(cx - radius, cy - radius, radius * 2, radius * 2);\n\t\tmgraphics.fill();\n\t\t\n\t\t// 枠線\n\t\tvar border_alpha = is_hover ? 0.5 : 0.3;\n\t\tmgraphics.set_source_rgba(0.3, 0.3, 0.4, border_alpha);\n\t\tmgraphics.ellipse(cx - radius, cy - radius, radius * 2, radius * 2);\n\t\tmgraphics.set_line_width(2);\n\t\tmgraphics.stroke();\n\t}\n\t\n\t// 現在ステップの強調枠\n\tif (is_current) {\n\t\tvar frame_radius = radius * 1.3 * pulse;\n\t\tmgraphics.set_source_rgba(1, 1, 1, 0.8);\n\t\tmgraphics.ellipse(cx - frame_radius, cy - frame_radius, frame_radius * 2, frame_radius * 2);\n\t\tmgraphics.set_line_width(3);\n\t\tmgraphics.stroke();\n\t}\n\t\n\t// ステップ番号\n\tif (_show_values) {\n\t\tmgraphics.select_font_face(\"Arial\");\n\t\tmgraphics.set_font_size(size * 0.25);\n\t\tvar label = (index + 1).toString();\n\t\tvar text_extent = mgraphics.text_measure(label);\n\t\t\n\t\tvar text_color = step.active ? [1, 1, 1] : [0.5, 0.5, 0.6];\n\t\tmgraphics.set_source_rgba(text_color[0], text_color[1], text_color[2], 0.8);\n\t\tmgraphics.move_to(cx - text_extent[0] * 0.5, cy + text_extent[1] * 0.3);\n\t\tmgraphics.text_path(label);\n\t\tmgraphics.fill();\n\t}\n}\n\nfunction drawPitchVelocityBar(index, x, y, bar_width, max_height, step) {\n\tvar is_current = (index === current_step);\n\tvar is_hover = (index === hover_step);\n\t\n\t// 色の計算\n\tvar hue = step.note / (_max_note - _min_note);\n\tvar color = hsvToRgb(hue * 0.7, 0.8, 1.0);\n\t\n\t// ピッチの高さ（0-1）\n\tvar pitch_ratio = (step.note - _min_note) / (_max_note - _min_note);\n\tvar pitch_height = max_height * pitch_ratio;\n\t\n\t// ベロシティの透明度\n\tvar velocity_alpha = step.velocity / 127;\n\t\n\tif (step.active) {\n\t\t// バーの影\n\t\tmgraphics.set_source_rgba(0, 0, 0, 0.4);\n\t\tmgraphics.rectangle(x + 2, y + max_height - pitch_height + 2, bar_width - 4, pitch_height);\n\t\tmgraphics.fill();\n\t\t\n\t\t// グロー\n\t\tif (is_current) {\n\t\t\tfor (var i = 2; i >= 1; i--) {\n\t\t\t\tvar glow = i * 2;\n\t\t\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], 0.15 / i);\n\t\t\t\tmgraphics.rectangle(x - glow, y + max_height - pitch_height - glow, bar_width + glow * 2, pitch_height + glow * 2);\n\t\t\t\tmgraphics.fill();\n\t\t\t}\n\t\t}\n\t\t\n\t\t// バー本体（グラデーション風）\n\t\tvar segments = Math.max(Math.floor(pitch_height / 5), 1);\n\t\tfor (var i = 0; i < segments; i++) {\n\t\t\tvar seg_y = y + max_height - pitch_height + (pitch_height / segments) * i;\n\t\t\tvar seg_height = Math.ceil(pitch_height / segments) + 1;\n\t\t\tvar brightness = (0.6 + (i / segments) * 0.4) * velocity_alpha;\n\t\t\tmgraphics.set_source_rgba(color[0] * brightness, color[1] * brightness, color[2] * brightness, 1);\n\t\t\tmgraphics.rectangle(x, seg_y, bar_width, seg_height);\n\t\t\tmgraphics.fill();\n\t\t}\n\t\t\n\t\t// ハイライト\n\t\tmgraphics.set_source_rgba(1, 1, 1, 0.3 * velocity_alpha);\n\t\tmgraphics.rectangle(x + 2, y + max_height - pitch_height, bar_width - 4, Math.min(pitch_height * 0.2, 10));\n\t\tmgraphics.fill();\n\t\t\n\t} else {\n\t\t// 非アクティブ - 薄い枠のみ\n\t\tmgraphics.set_source_rgba(0.2, 0.2, 0.25, 0.5);\n\t\tmgraphics.rectangle(x, y, bar_width, max_height);\n\t\tmgraphics.set_line_width(1);\n\t\tmgraphics.stroke();\n\t}\n\t\n\t// ベースライン\n\tmgraphics.set_source_rgba(0.3, 0.3, 0.4, 0.8);\n\tmgraphics.move_to(x, y + max_height);\n\tmgraphics.line_to(x + bar_width, y + max_height);\n\tmgraphics.set_line_width(2);\n\tmgraphics.stroke();\n\t\n\t// 数値表示（ホバー時またはアクティブ時）\n\tif (_show_values && (is_hover || is_current) && step.active) {\n\t\tmgraphics.select_font_face(\"Arial\");\n\t\tmgraphics.set_font_size(9);\n\t\t\n\t\t// ノート名表示\n\t\tvar note_name = midiNoteToName(step.note);\n\t\tvar text_extent = mgraphics.text_measure(note_name);\n\t\t\n\t\tmgraphics.set_source_rgba(0, 0, 0, 0.8);\n\t\tmgraphics.move_to(x + bar_width * 0.5 - text_extent[0] * 0.5 + 1, y - 3);\n\t\tmgraphics.text_path(note_name);\n\t\tmgraphics.fill();\n\t\t\n\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\t\tmgraphics.move_to(x + bar_width * 0.5 - text_extent[0] * 0.5, y - 4);\n\t\tmgraphics.text_path(note_name);\n\t\tmgraphics.fill();\n\t}\n}\n\n// HSVからRGBへの変換\nfunction hsvToRgb(h, s, v) {\n\tvar r, g, b;\n\tvar i = Math.floor(h * 6);\n\tvar f = h * 6 - i;\n\tvar p = v * (1 - s);\n\tvar q = v * (1 - f * s);\n\tvar t = v * (1 - (1 - f) * s);\n\t\n\tswitch (i % 6) {\n\t\tcase 0: r = v; g = t; b = p; break;\n\t\tcase 1: r = q; g = v; b = p; break;\n\t\tcase 2: r = p; g = v; b = t; break;\n\t\tcase 3: r = p; g = q; b = v; break;\n\t\tcase 4: r = t; g = p; b = v; break;\n\t\tcase 5: r = v; g = p; b = q; break;\n\t}\n\t\n\treturn [r, g, b];\n}\n\n// MIDIノート番号を音名に変換\nfunction midiNoteToName(note) {\n\tvar names = [\"C\", \"C#\", \"D\", \"D#\", \"E\", \"F\", \"F#\", \"G\", \"G#\", \"A\", \"A#\", \"B\"];\n\tvar octave = Math.floor(note / 12) - 1;\n\tvar name = names[note % 12];\n\treturn name + octave;\n}\n\n// ステップを進める（外部からのbang）\nfunction bang() {\n\tcurrent_step = (current_step + 1) % num_steps;\n\t\n\t// アクティブなステップならMIDI出力\n\tvar step = steps[current_step];\n\tif (step.active) {\n\t\toutlet(0, step.note, step.velocity, step.duration);\n\t}\n\t\n\t// 現在位置を出力（ビジュアル同期用）\n\toutlet(1, current_step);\n\t\n\tmgraphics.redraw();\n}\n\n// ステップ位置を設定\nfunction step(s) {\n\tcurrent_step = Math.max(0, Math.min(num_steps - 1, s));\n\tmgraphics.redraw();\n}\n\n// リセット\nfunction reset() {\n\tcurrent_step = 0;\n\tmgraphics.redraw();\n}\n\n// 全クリア\nfunction clear() {\n\tinit_steps();\n\tmgraphics.redraw();\n}\n\n// データの保存/読み込み\nfunction getvalueof() {\n\treturn steps;\n}\n\nfunction setvalueof(data) {\n\tif (data && data.length === num_steps) {\n\t\tsteps = data;\n\t\tmgraphics.redraw();\n\t}\n}\n\n// マウスイベント\nvar last_x, last_y;\n\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n\tlast_x = x;\n\tlast_y = y;\n\t\n\tvar clicked_step = getStepAtPosition(x, y);\n\tvar clicked_bar = getBarAtPosition(x, y);\n\t\n\tif (clicked_step >= 0) {\n\t\t// ステップボタンクリック - ON/OFF切り替え\n\t\tsteps[clicked_step].active = !steps[clicked_step].active;\n\t\tmgraphics.redraw();\n\t\tnotifyclients();\n\t} else if (clicked_bar >= 0) {\n\t\t// バークリック - ドラッグ開始\n\t\tdragging_step = clicked_bar;\n\t\tdrag_mode = shift ? \"velocity\" : \"pitch\";\n\t\tupdateStepFromBar(x, y, dragging_step, drag_mode);\n\t}\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {\n\tif (dragging_step >= 0) {\n\t\tdrag_mode = shift ? \"velocity\" : \"pitch\";\n\t\tupdateStepFromBar(x, y, dragging_step, drag_mode);\n\t}\n\tlast_x = x;\n\tlast_y = y;\n}\nondrag.local = 1;\n\nfunction onidlemouse(x, y) {\n\tvar new_hover = getStepAtPosition(x, y);\n\tif (new_hover < 0) {\n\t\tnew_hover = getBarAtPosition(x, y);\n\t}\n\t\n\tif (new_hover !== hover_step) {\n\t\thover_step = new_hover;\n\t\tmgraphics.redraw();\n\t}\n}\nonidlemouse.local = 1;\n\nfunction onidlemouseup(x, y, but, cmd, shift, capslock, option, ctrl) {\n\tdragging_step = -1;\n\tdrag_mode = \"\";\n}\nonidlemouseup.local = 1;\n\nfunction ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n\tvar clicked_step = getStepAtPosition(x, y);\n\t\n\tif (clicked_step >= 0) {\n\t\t// ステップリセット\n\t\tsteps[clicked_step] = {\n\t\t\tactive: false,\n\t\t\tnote: _default_note,\n\t\t\tvelocity: 100,\n\t\t\tduration: 0.8\n\t\t};\n\t\tmgraphics.redraw();\n\t\tnotifyclients();\n\t} else {\n\t\t// 全体クリア\n\t\tclear();\n\t}\n}\nondblclick.local = 1;\n\n// ヘルパー関数\nfunction getStepAtPosition(x, y) {\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar margin = 10;\n\tvar button_area_height = height * 0.3;\n\t\n\tvar cols = 8;\n\tvar rows = 2;\n\tvar button_width = (width - margin * (cols + 1)) / cols;\n\tvar button_height = (button_area_height - margin * (rows + 1)) / rows;\n\tvar button_size = Math.min(button_width, button_height);\n\t\n\tfor (var i = 0; i < num_steps; i++) {\n\t\tvar row = Math.floor(i / cols);\n\t\tvar col = i % cols;\n\t\tvar bx = margin + col * (button_size + margin);\n\t\tvar by = margin + row * (button_size + margin);\n\t\t\n\t\tvar cx = bx + button_size * 0.5;\n\t\tvar cy = by + button_size * 0.5;\n\t\tvar radius = button_size * 0.4;\n\t\t\n\t\tvar dx = x - cx;\n\t\tvar dy = y - cy;\n\t\tvar dist = Math.sqrt(dx * dx + dy * dy);\n\t\t\n\t\tif (dist <= radius) {\n\t\t\treturn i;\n\t\t}\n\t}\n\t\n\treturn -1;\n}\n\nfunction getBarAtPosition(x, y) {\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar margin = 10;\n\tvar button_area_height = height * 0.3;\n\tvar bar_area_y = button_area_height + margin * 2;\n\tvar bar_area_height = height - button_area_height - margin * 3;\n\t\n\tif (y < bar_area_y || y > bar_area_y + bar_area_height) {\n\t\treturn -1;\n\t}\n\t\n\tvar bar_width = (width - margin * (num_steps + 1)) / num_steps;\n\t\n\tfor (var i = 0; i < num_steps; i++) {\n\t\tvar bx = margin + i * (bar_width + margin);\n\t\t\n\t\tif (x >= bx && x <= bx + bar_width) {\n\t\t\treturn i;\n\t\t}\n\t}\n\t\n\treturn -1;\n}\n\nfunction updateStepFromBar(x, y, step_index, mode) {\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar margin = 10;\n\tvar button_area_height = height * 0.3;\n\tvar bar_area_y = button_area_height + margin * 2;\n\tvar bar_area_height = height - button_area_height - margin * 3;\n\t\n\tvar relative_y = y - bar_area_y;\n\tvar ratio = 1 - Math.max(0, Math.min(1, relative_y / bar_area_height));\n\t\n\tif (mode === \"pitch\") {\n\t\tsteps[step_index].note = Math.round(_min_note + ratio * (_max_note - _min_note));\n\t\tsteps[step_index].active = true; // 自動的にアクティブ化\n\t} else if (mode === \"velocity\") {\n\t\tsteps[step_index].velocity = Math.round(ratio * 127);\n\t}\n\t\n\tmgraphics.redraw();\n\tnotifyclients();\n}\n\n// アニメーション\nfunction loadbang() {\n\tif (_animate) {\n\t\tvar task = new Task(animate_tick, this);\n\t\ttask.interval = 50;\n\t\ttask.repeat();\n\t}\n}\n\nfunction animate_tick() {\n\tmgraphics.redraw();\n}",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
, 			{
				"box" : 				{
					"id" : "obj-8",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 51.0, 556.0, 50.0, 22.0 ],
					"text" : "1"
				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-6",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 82.0, 53.0, 140.0, 454.0 ],
					"textfile" : 					{
						"text" : "/*\nAMCJ Presentation Flashy Slider\n派手で魅力的な3Dライクスライダー\n*/\n\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\nvar val = 0;\nvar _range = 1.;\nvar _orientation = \"vertical\"; // \"vertical\" or \"horizontal\"\nvar _show_value = 1;\nvar _show_ticks = 1;\nvar _animate = 1;\nvar _thumb_size = 35;\n\n// アニメーション用\nvar pulse_phase = 0;\nvar particle_phase = 0;\n\nfunction paint()\n{\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar is_vertical = (_orientation === \"vertical\");\n\t\n\t// 背景\n\tmgraphics.set_source_rgba(0.05, 0.05, 0.1, 1);\n\tmgraphics.rectangle(0, 0, width, height);\n\tmgraphics.fill();\n\t\n\t// パルスアニメーション\n\tvar pulse = _animate ? 1 + Math.sin(pulse_phase) * 0.03 : 1;\n\tpulse_phase += 0.08;\n\tparticle_phase += 0.15;\n\t\n\t// 値に応じた色相変化\n\tvar hue = val * 0.7;\n\tvar color = hsvToRgb(hue, 0.8, 1.0);\n\t\n\tif (is_vertical) {\n\t\tpaintVertical(width, height, color, pulse);\n\t} else {\n\t\tpaintHorizontal(width, height, color, pulse);\n\t}\n}\n\nfunction paintVertical(width, height, color, pulse)\n{\n\tvar cx = width * 0.5;\n\tvar track_width = Math.min(width * 0.3, 40);\n\tvar track_x = cx - track_width * 0.5;\n\tvar margin = _thumb_size;\n\tvar track_height = height - margin * 2;\n\tvar track_y = margin;\n\t\n\t// === レイヤー1: トラック外側グロー ===\n\tfor (var i = 3; i >= 1; i--) {\n\t\tvar glow = i * 4;\n\t\tmgraphics.set_source_rgba(0.2, 0.3, 0.5, 0.1 / i);\n\t\tmgraphics.rectangle(track_x - glow, track_y - glow, track_width + glow * 2, track_height + glow * 2);\n\t\tmgraphics.fill();\n\t}\n\t\n\t// === レイヤー2: トラック本体（凹んだ溝） ===\n\t// 暗い背景\n\tmgraphics.set_source_rgba(0.08, 0.08, 0.12, 1);\n\tmgraphics.rectangle(track_x, track_y, track_width, track_height);\n\tmgraphics.fill();\n\t\n\t// 内側の影（左と上）\n\tmgraphics.set_source_rgba(0, 0, 0, 0.6);\n\tmgraphics.rectangle(track_x, track_y, 3, track_height);\n\tmgraphics.fill();\n\tmgraphics.rectangle(track_x, track_y, track_width, 3);\n\tmgraphics.fill();\n\t\n\t// 内側のハイライト（右と下）\n\tmgraphics.set_source_rgba(1, 1, 1, 0.1);\n\tmgraphics.rectangle(track_x + track_width - 3, track_y, 3, track_height);\n\tmgraphics.fill();\n\tmgraphics.rectangle(track_x, track_y + track_height - 3, track_width, 3);\n\tmgraphics.fill();\n\t\n\t// === レイヤー3: プログレスバー ===\n\tvar progress_height = track_height * val;\n\tvar progress_y = track_y + track_height - progress_height;\n\t\n\tif (val > 0) {\n\t\t// グロー効果\n\t\tfor (var i = 2; i >= 0; i--) {\n\t\t\tvar glow = i * 3;\n\t\t\tvar alpha = (0.3 - i * 0.1);\n\t\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], alpha);\n\t\t\tmgraphics.rectangle(track_x - glow, progress_y - glow, track_width + glow * 2, progress_height + glow * 2);\n\t\t\tmgraphics.fill();\n\t\t}\n\t\t\n\t\t// プログレスバー本体（グラデーション風）\n\t\tvar segments = Math.max(Math.floor(progress_height / 5), 1);\n\t\tfor (var i = 0; i < segments; i++) {\n\t\t\tvar seg_y = progress_y + (progress_height / segments) * i;\n\t\t\tvar seg_height = Math.ceil(progress_height / segments) + 1;\n\t\t\tvar brightness = 0.7 + (i / segments) * 0.3;\n\t\t\tmgraphics.set_source_rgba(color[0] * brightness, color[1] * brightness, color[2] * brightness, 1);\n\t\t\tmgraphics.rectangle(track_x + 2, seg_y, track_width - 4, seg_height);\n\t\t\tmgraphics.fill();\n\t\t}\n\t}\n\t\n\t// === レイヤー4: 目盛り ===\n\tif (_show_ticks) {\n\t\tmgraphics.set_source_rgba(0.4, 0.4, 0.5, 0.8);\n\t\tvar ticks = [0, 0.25, 0.5, 0.75, 1.0];\n\t\tfor (var i = 0; i < ticks.length; i++) {\n\t\t\tvar tick_y = track_y + track_height * (1 - ticks[i]);\n\t\t\tmgraphics.move_to(track_x + track_width + 5, tick_y);\n\t\t\tmgraphics.line_to(track_x + track_width + 12, tick_y);\n\t\t\tmgraphics.set_line_width(2);\n\t\t\tmgraphics.stroke();\n\t\t\t\n\t\t\t// ラベル\n\t\t\tmgraphics.select_font_face(\"Arial\");\n\t\t\tmgraphics.set_font_size(10);\n\t\t\tvar label = Math.round(ticks[i] * 100).toString();\n\t\t\tmgraphics.move_to(track_x + track_width + 15, tick_y + 4);\n\t\t\tmgraphics.text_path(label);\n\t\t\tmgraphics.fill();\n\t\t}\n\t}\n\t\n\t// === レイヤー5: つまみ ===\n\tvar thumb_y = track_y + track_height * (1 - val);\n\tpaintThumb(cx, thumb_y, _thumb_size, color, pulse);\n\t\n\t// === レイヤー6: 数値表示 ===\n\tif (_show_value) {\n\t\tvar display_val = Math.round(val * 100);\n\t\tmgraphics.select_font_face(\"Arial\");\n\t\tmgraphics.set_font_size(16);\n\t\tvar text = display_val.toString();\n\t\tvar text_extent = mgraphics.text_measure(text);\n\t\t\n\t\t// テキストの影\n\t\tmgraphics.set_source_rgba(0, 0, 0, 0.8);\n\t\tmgraphics.move_to(cx - text_extent[0] * 0.5 + 1, thumb_y + 6);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t\t\n\t\t// テキスト本体\n\t\tmgraphics.set_source_rgba(1, 1, 1, 1);\n\t\tmgraphics.move_to(cx - text_extent[0] * 0.5, thumb_y + 5);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t}\n}\n\nfunction paintHorizontal(width, height, color, pulse)\n{\n\tvar cy = height * 0.5;\n\tvar track_height = Math.min(height * 0.3, 40);\n\tvar track_y = cy - track_height * 0.5;\n\tvar margin = _thumb_size;\n\tvar track_width = width - margin * 2;\n\tvar track_x = margin;\n\t\n\t// === レイヤー1: トラック外側グロー ===\n\tfor (var i = 3; i >= 1; i--) {\n\t\tvar glow = i * 4;\n\t\tmgraphics.set_source_rgba(0.2, 0.3, 0.5, 0.1 / i);\n\t\tmgraphics.rectangle(track_x - glow, track_y - glow, track_width + glow * 2, track_height + glow * 2);\n\t\tmgraphics.fill();\n\t}\n\t\n\t// === レイヤー2: トラック本体（凹んだ溝） ===\n\tmgraphics.set_source_rgba(0.08, 0.08, 0.12, 1);\n\tmgraphics.rectangle(track_x, track_y, track_width, track_height);\n\tmgraphics.fill();\n\t\n\t// 内側の影（左と上）\n\tmgraphics.set_source_rgba(0, 0, 0, 0.6);\n\tmgraphics.rectangle(track_x, track_y, track_width, 3);\n\tmgraphics.fill();\n\tmgraphics.rectangle(track_x, track_y, 3, track_height);\n\tmgraphics.fill();\n\t\n\t// 内側のハイライト（右と下）\n\tmgraphics.set_source_rgba(1, 1, 1, 0.1);\n\tmgraphics.rectangle(track_x, track_y + track_height - 3, track_width, 3);\n\tmgraphics.fill();\n\tmgraphics.rectangle(track_x + track_width - 3, track_y, 3, track_height);\n\tmgraphics.fill();\n\t\n\t// === レイヤー3: プログレスバー ===\n\tvar progress_width = track_width * val;\n\t\n\tif (val > 0) {\n\t\t// グロー効果\n\t\tfor (var i = 2; i >= 0; i--) {\n\t\t\tvar glow = i * 3;\n\t\t\tvar alpha = (0.3 - i * 0.1);\n\t\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], alpha);\n\t\t\tmgraphics.rectangle(track_x - glow, track_y - glow, progress_width + glow * 2, track_height + glow * 2);\n\t\t\tmgraphics.fill();\n\t\t}\n\t\t\n\t\t// プログレスバー本体\n\t\tvar segments = Math.max(Math.floor(progress_width / 5), 1);\n\t\tfor (var i = 0; i < segments; i++) {\n\t\t\tvar seg_x = track_x + (progress_width / segments) * i;\n\t\t\tvar seg_width = Math.ceil(progress_width / segments) + 1;\n\t\t\tvar brightness = 0.7 + (i / segments) * 0.3;\n\t\t\tmgraphics.set_source_rgba(color[0] * brightness, color[1] * brightness, color[2] * brightness, 1);\n\t\t\tmgraphics.rectangle(seg_x, track_y + 2, seg_width, track_height - 4);\n\t\t\tmgraphics.fill();\n\t\t}\n\t}\n\t\n\t// === レイヤー4: 目盛り ===\n\tif (_show_ticks) {\n\t\tmgraphics.set_source_rgba(0.4, 0.4, 0.5, 0.8);\n\t\tvar ticks = [0, 0.25, 0.5, 0.75, 1.0];\n\t\tfor (var i = 0; i < ticks.length; i++) {\n\t\t\tvar tick_x = track_x + track_width * ticks[i];\n\t\t\tmgraphics.move_to(tick_x, track_y + track_height + 5);\n\t\t\tmgraphics.line_to(tick_x, track_y + track_height + 12);\n\t\t\tmgraphics.set_line_width(2);\n\t\t\tmgraphics.stroke();\n\t\t\t\n\t\t\t// ラベル\n\t\t\tmgraphics.select_font_face(\"Arial\");\n\t\t\tmgraphics.set_font_size(10);\n\t\t\tvar label = Math.round(ticks[i] * 100).toString();\n\t\t\tvar text_extent = mgraphics.text_measure(label);\n\t\t\tmgraphics.move_to(tick_x - text_extent[0] * 0.5, track_y + track_height + 24);\n\t\t\tmgraphics.text_path(label);\n\t\t\tmgraphics.fill();\n\t\t}\n\t}\n\t\n\t// === レイヤー5: つまみ ===\n\tvar thumb_x = track_x + track_width * val;\n\tpaintThumb(thumb_x, cy, _thumb_size, color, pulse);\n\t\n\t// === レイヤー6: 数値表示 ===\n\tif (_show_value) {\n\t\tvar display_val = Math.round(val * 100);\n\t\tmgraphics.select_font_face(\"Arial\");\n\t\tmgraphics.set_font_size(16);\n\t\tvar text = display_val.toString();\n\t\tvar text_extent = mgraphics.text_measure(text);\n\t\t\n\t\t// テキストの影\n\t\tmgraphics.set_source_rgba(0, 0, 0, 0.8);\n\t\tmgraphics.move_to(thumb_x - text_extent[0] * 0.5 + 1, cy + 6);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t\t\n\t\t// テキスト本体\n\t\tmgraphics.set_source_rgba(1, 1, 1, 1);\n\t\tmgraphics.move_to(thumb_x - text_extent[0] * 0.5, cy + 5);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t}\n}\n\nfunction paintThumb(cx, cy, size, color, pulse)\n{\n\tvar radius = size * 0.5 * pulse;\n\t\n\t// === つまみの影 ===\n\tvar shadow_offset = 3;\n\tmgraphics.set_source_rgba(0, 0, 0, 0.5);\n\tmgraphics.ellipse(cx - radius + shadow_offset, cy - radius + shadow_offset, radius * 2, radius * 2);\n\tmgraphics.fill();\n\t\n\t// === つまみグロー（3層） ===\n\tfor (var i = 3; i >= 1; i--) {\n\t\tvar glow_radius = radius * (1.0 + i * 0.12);\n\t\tvar glow_alpha = 0.2 / i;\n\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], glow_alpha);\n\t\tmgraphics.ellipse(cx - glow_radius, cy - glow_radius, glow_radius * 2, glow_radius * 2);\n\t\tmgraphics.fill();\n\t}\n\t\n\t// === つまみベース（多層円） ===\n\t// 外側の暗い円\n\tmgraphics.set_source_rgba(0.1, 0.1, 0.15, 1);\n\tmgraphics.ellipse(cx - radius, cy - radius, radius * 2, radius * 2);\n\tmgraphics.fill();\n\t\n\t// 中間の円\n\tvar mid_radius = radius * 0.85;\n\tmgraphics.set_source_rgba(0.15, 0.15, 0.2, 1);\n\tmgraphics.ellipse(cx - mid_radius, cy - mid_radius, mid_radius * 2, mid_radius * 2);\n\tmgraphics.fill();\n\t\n\t// カラーリング\n\tvar inner_radius = radius * 0.7;\n\tmgraphics.set_source_rgba(color[0] * 0.6, color[1] * 0.6, color[2] * 0.6, 1);\n\tmgraphics.ellipse(cx - inner_radius, cy - inner_radius, inner_radius * 2, inner_radius * 2);\n\tmgraphics.fill();\n\t\n\t// === つまみハイライト（上部） ===\n\tmgraphics.set_source_rgba(1, 1, 1, 0.4);\n\tmgraphics.arc(cx, cy - radius * 0.2, radius * 0.6, Math.PI * 1.2, Math.PI * 1.8);\n\tmgraphics.set_line_width(radius * 0.3);\n\tmgraphics.stroke();\n\t\n\t// === つまみリング（カラー） ===\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 0.9);\n\tmgraphics.ellipse(cx - radius * 0.9, cy - radius * 0.9, radius * 1.8, radius * 1.8);\n\tmgraphics.set_line_width(2);\n\tmgraphics.stroke();\n\t\n\t// === 中心ドット ===\n\tvar dot_radius = radius * 0.2;\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\tmgraphics.ellipse(cx - dot_radius, cy - dot_radius, dot_radius * 2, dot_radius * 2);\n\tmgraphics.fill();\n\t\n\tmgraphics.set_source_rgba(1, 1, 1, 0.9);\n\tmgraphics.ellipse(cx - dot_radius * 0.5, cy - dot_radius * 0.5, dot_radius, dot_radius);\n\tmgraphics.fill();\n}\n\n// HSVからRGBへの変換\nfunction hsvToRgb(h, s, v) {\n\tvar r, g, b;\n\tvar i = Math.floor(h * 6);\n\tvar f = h * 6 - i;\n\tvar p = v * (1 - s);\n\tvar q = v * (1 - f * s);\n\tvar t = v * (1 - (1 - f) * s);\n\t\n\tswitch (i % 6) {\n\t\tcase 0: r = v; g = t; b = p; break;\n\t\tcase 1: r = q; g = v; b = p; break;\n\t\tcase 2: r = p; g = v; b = t; break;\n\t\tcase 3: r = p; g = q; b = v; break;\n\t\tcase 4: r = t; g = p; b = v; break;\n\t\tcase 5: r = v; g = p; b = q; break;\n\t}\n\t\n\treturn [r, g, b];\n}\n\nfunction bang()\n{\n\tmgraphics.redraw();\n\toutlet(0, val);\n}\n\nfunction msg_float(v)\n{\n\tval = Math.min(Math.max(0, v), 1);\n\tnotifyclients();\n\tbang();\n}\n\nfunction set(v)\n{\n\tval = Math.min(Math.max(0, v), 1);\n\tnotifyclients();\n\tmgraphics.redraw();\n}\n\nfunction setvalueof(v)\n{\n\tmsg_float(v);\n}\n\nfunction getvalueof()\n{\n\treturn val;\n}\n\nfunction orientation(o)\n{\n\t_orientation = o;\n\tmgraphics.redraw();\n}\n\n// マウスイベント\nvar last_x, last_y;\nvar is_dragging = 0;\n\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tlast_x = x;\n\tlast_y = y;\n\tis_dragging = 1;\n\t\n\t// クリック位置に即座にジャンプ\n\tupdateValueFromMouse(x, y);\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tif (is_dragging) {\n\t\tupdateValueFromMouse(x, y, shift);\n\t}\n\tlast_x = x;\n\tlast_y = y;\n}\nondrag.local = 1;\n\nfunction onidlemouseup(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tis_dragging = 0;\n}\nonidlemouseup.local = 1;\n\nfunction updateValueFromMouse(x, y, fine_tune)\n{\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar is_vertical = (_orientation === \"vertical\");\n\tvar margin = _thumb_size;\n\tvar f;\n\t\n\tif (is_vertical) {\n\t\tvar track_height = height - margin * 2;\n\t\tvar track_y = margin;\n\t\tvar relative_y = y - track_y;\n\t\tf = 1 - (relative_y / track_height);\n\t} else {\n\t\tvar track_width = width - margin * 2;\n\t\tvar track_x = margin;\n\t\tvar relative_x = x - track_x;\n\t\tf = relative_x / track_width;\n\t}\n\t\n\tif (fine_tune) {\n\t\t// 微調整モード：現在値からの相対変化\n\t\tvar delta = f - val;\n\t\tf = val + delta * 0.1;\n\t}\n\t\n\tmsg_float(f);\n}\n\nfunction ondblclick(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tlast_x = x;\n\tlast_y = y;\n\tmsg_float(0);\n}\nondblclick.local = 1;\n\n// アニメーション用のタイマー\nfunction loadbang()\n{\n\tif (_animate) {\n\t\tvar task = new Task(animate_tick, this);\n\t\ttask.interval = 50;\n\t\ttask.repeat();\n\t}\n}\n\nfunction animate_tick()\n{\n\tmgraphics.redraw();\n}",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-1",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 459.0, 50.0, 150.0, 150.0 ],
					"textfile" : 					{
						"text" : "/*\nAMCJ Presentation Flashy Knob\n派手で魅力的な3Dライクノブ\n*/\n\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\nvar val = 0;\nvar _range = 1.;\nvar _degrees = 270.;\nvar _show_value = 1;\nvar _animate = 1;\n\n// アニメーション用\nvar pulse_phase = 0;\n\nfunction paint()\n{\n\tvar viewsize = mgraphics.size;\n\tvar width = viewsize[0];\n\tvar height = viewsize[1];\n\tvar cx = width * 0.5;\n\tvar cy = height * 0.5;\n\tvar radius = Math.min(width, height) * 0.4;\n\t\n\t// 背景を黒に\n\tmgraphics.set_source_rgba(0.05, 0.05, 0.1, 1);\n\tmgraphics.rectangle(0, 0, width, height);\n\tmgraphics.fill();\n\t\n\t// パルスアニメーション\n\tvar pulse = _animate ? 1 + Math.sin(pulse_phase) * 0.02 : 1;\n\tpulse_phase += 0.1;\n\t\n\t// 値に応じた色相変化 (0 = 青, 0.5 = シアン, 1 = マゼンタ)\n\tvar hue = val * 0.7; // 0 to 0.7 (青→マゼンタ)\n\tvar color = hsvToRgb(hue, 0.8, 1.0);\n\t\n\t// === レイヤー1: 外側グロー効果 (3層) ===\n\tfor (var i = 3; i >= 1; i--) {\n\t\tvar glow_radius = radius * (1.0 + i * 0.15) * pulse;\n\t\tvar glow_alpha = 0.15 / i;\n\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], glow_alpha);\n\t\tmgraphics.ellipse(cx - glow_radius, cy - glow_radius, glow_radius * 2, glow_radius * 2);\n\t\tmgraphics.fill();\n\t}\n\t\n\t// === レイヤー2: ベース円（暗いグラデーション風） ===\n\t// 外側の暗い円\n\tmgraphics.set_source_rgba(0.1, 0.1, 0.15, 1);\n\tmgraphics.ellipse(cx - radius, cy - radius, radius * 2, radius * 2);\n\tmgraphics.fill();\n\t\n\t// 中間の円（少し明るい）\n\tvar mid_radius = radius * 0.85;\n\tmgraphics.set_source_rgba(0.15, 0.15, 0.2, 1);\n\tmgraphics.ellipse(cx - mid_radius, cy - mid_radius, mid_radius * 2, mid_radius * 2);\n\tmgraphics.fill();\n\t\n\t// === レイヤー3: 影（下側） ===\n\tvar shadow_radius = radius * 0.8;\n\tmgraphics.set_source_rgba(0, 0, 0, 0.5);\n\tmgraphics.arc(cx, cy + radius * 0.05, shadow_radius, Math.PI * 0.2, Math.PI * 0.8);\n\tmgraphics.set_line_width(radius * 0.3);\n\tmgraphics.stroke();\n\t\n\t// === レイヤー4: プログレスアーク（値に応じた円弧） ===\n\tvar ndegrees = _degrees;\n\tvar start = (270 - ndegrees * 0.5) * (Math.PI / 180);\n\tvar end = (270 + ndegrees * 0.5) * (Math.PI / 180);\n\tvar prop = val / _range;\n\tvar progress_end = start + (end - start) * prop;\n\t\n\t// 背景トラック（暗い）\n\tmgraphics.set_source_rgba(0.2, 0.2, 0.25, 1);\n\tmgraphics.arc(cx, cy, radius * 0.75, start, end);\n\tmgraphics.set_line_width(radius * 0.25);\n\tmgraphics.stroke();\n\t\n\t// プログレスアーク（カラフル）\n\tif (prop > 0) {\n\t\t// グラデーション風に複数の円弧を重ねる\n\t\tfor (var i = 0; i < 3; i++) {\n\t\t\tvar offset = i * 0.03;\n\t\t\tvar alpha = 1 - i * 0.3;\n\t\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], alpha);\n\t\t\tmgraphics.arc(cx, cy, radius * (0.75 + offset), start, progress_end);\n\t\t\tmgraphics.set_line_width(radius * 0.25);\n\t\t\tmgraphics.stroke();\n\t\t}\n\t}\n\t\n\t// === レイヤー5: ハイライト（上側の光沢） ===\n\tvar highlight_radius = radius * 0.7;\n\tmgraphics.set_source_rgba(1, 1, 1, 0.3);\n\tmgraphics.arc(cx, cy - radius * 0.1, highlight_radius, Math.PI * 1.2, Math.PI * 1.8);\n\tmgraphics.set_line_width(radius * 0.15);\n\tmgraphics.stroke();\n\t\n\t// === レイヤー6: 中心部 ===\n\tvar center_radius = radius * 0.4;\n\t\n\t// 中心の暗い部分\n\tmgraphics.set_source_rgba(0.08, 0.08, 0.12, 1);\n\tmgraphics.ellipse(cx - center_radius, cy - center_radius, center_radius * 2, center_radius * 2);\n\tmgraphics.fill();\n\t\n\t// 中心のリング（カラー）\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 0.8);\n\tmgraphics.ellipse(cx - center_radius, cy - center_radius, center_radius * 2, center_radius * 2);\n\tmgraphics.set_line_width(3);\n\tmgraphics.stroke();\n\t\n\t// === レイヤー7: インジケーター針 ===\n\tvar angle = start + (end - start) * prop;\n\tvar needle_start = radius * 0.2;\n\tvar needle_end = radius * 0.65;\n\t\n\tvar nx1 = cx + Math.cos(angle) * needle_start;\n\tvar ny1 = cy + Math.sin(angle) * needle_start;\n\tvar nx2 = cx + Math.cos(angle) * needle_end;\n\tvar ny2 = cy + Math.sin(angle) * needle_end;\n\t\n\t// 針の影\n\tmgraphics.set_source_rgba(0, 0, 0, 0.5);\n\tmgraphics.move_to(nx1 + 2, ny1 + 2);\n\tmgraphics.line_to(nx2 + 2, ny2 + 2);\n\tmgraphics.set_line_width(4);\n\tmgraphics.stroke();\n\t\n\t// 針本体（グラデーション風に2本）\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\tmgraphics.move_to(nx1, ny1);\n\tmgraphics.line_to(nx2, ny2);\n\tmgraphics.set_line_width(5);\n\tmgraphics.stroke();\n\t\n\tmgraphics.set_source_rgba(1, 1, 1, 0.8);\n\tmgraphics.move_to(nx1, ny1);\n\tmgraphics.line_to(nx2, ny2);\n\tmgraphics.set_line_width(2);\n\tmgraphics.stroke();\n\t\n\t// 針の先端ドット\n\tvar dot_radius = 6;\n\tmgraphics.set_source_rgba(1, 1, 1, 1);\n\tmgraphics.ellipse(nx2 - dot_radius, ny2 - dot_radius, dot_radius * 2, dot_radius * 2);\n\tmgraphics.fill();\n\t\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\tmgraphics.ellipse(nx2 - dot_radius * 0.6, ny2 - dot_radius * 0.6, dot_radius * 1.2, dot_radius * 1.2);\n\tmgraphics.fill();\n\t\n\t// 中心ドット\n\tvar center_dot = 8;\n\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\tmgraphics.ellipse(cx - center_dot, cy - center_dot, center_dot * 2, center_dot * 2);\n\tmgraphics.fill();\n\t\n\tmgraphics.set_source_rgba(1, 1, 1, 0.9);\n\tmgraphics.ellipse(cx - center_dot * 0.5, cy - center_dot * 0.5, center_dot, center_dot);\n\tmgraphics.fill();\n\t\n\t// === レイヤー8: 数値表示（オプション） ===\n\tif (_show_value) {\n\t\tvar display_val = Math.round(val * 100);\n\t\tmgraphics.select_font_face(\"Arial\");\n\t\tmgraphics.set_font_size(radius * 0.25);\n\t\t\n\t\tvar text = display_val.toString();\n\t\tvar text_extent = mgraphics.text_measure(text);\n\t\t\n\t\t// テキストの影\n\t\tmgraphics.set_source_rgba(0, 0, 0, 0.8);\n\t\tmgraphics.move_to(cx - text_extent[0] * 0.5 + 1, cy + radius * 1.05 + 1);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t\t\n\t\t// テキスト本体\n\t\tmgraphics.set_source_rgba(color[0], color[1], color[2], 1);\n\t\tmgraphics.move_to(cx - text_extent[0] * 0.5, cy + radius * 1.05);\n\t\tmgraphics.text_path(text);\n\t\tmgraphics.fill();\n\t}\n\t\n\t// === レイヤー9: 外周の装飾リング ===\n\tmgraphics.set_source_rgba(color[0] * 0.5, color[1] * 0.5, color[2] * 0.5, 0.3);\n\tmgraphics.ellipse(cx - radius * 1.05, cy - radius * 1.05, radius * 2.1, radius * 2.1);\n\tmgraphics.set_line_width(2);\n\tmgraphics.stroke();\n}\n\n// HSVからRGBへの変換\nfunction hsvToRgb(h, s, v) {\n\tvar r, g, b;\n\tvar i = Math.floor(h * 6);\n\tvar f = h * 6 - i;\n\tvar p = v * (1 - s);\n\tvar q = v * (1 - f * s);\n\tvar t = v * (1 - (1 - f) * s);\n\t\n\tswitch (i % 6) {\n\t\tcase 0: r = v; g = t; b = p; break;\n\t\tcase 1: r = q; g = v; b = p; break;\n\t\tcase 2: r = p; g = v; b = t; break;\n\t\tcase 3: r = p; g = q; b = v; break;\n\t\tcase 4: r = t; g = p; b = v; break;\n\t\tcase 5: r = v; g = p; b = q; break;\n\t}\n\t\n\treturn [r, g, b];\n}\n\nfunction bang()\n{\n\tmgraphics.redraw();\n\toutlet(0, val);\n}\n\nfunction msg_float(v)\n{\n\tval = Math.min(Math.max(0, v), 1);\n\tnotifyclients();\n\tbang();\n}\n\nfunction set(v)\n{\n\tval = Math.min(Math.max(0, v), 1);\n\tnotifyclients();\n\tmgraphics.redraw();\n}\n\nfunction setvalueof(v)\n{\n\tmsg_float(v);\n}\n\nfunction getvalueof()\n{\n\treturn val;\n}\n\n// マウスイベント\nvar last_x, last_y;\n\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tlast_x = x;\n\tlast_y = y;\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tvar f, dy;\n\tdy = y - last_y;\n\t\n\tif (shift) {\n\t\tf = val - dy * 0.001;\n\t} else {\n\t\tf = val - dy * 0.01;\n\t}\n\t\n\tmsg_float(f);\n\tlast_x = x;\n\tlast_y = y;\n}\nondrag.local = 1;\n\nfunction ondblclick(x, y, but, cmd, shift, capslock, option, ctrl)\n{\n\tlast_x = x;\n\tlast_y = y;\n\tmsg_float(0);\n}\nondblclick.local = 1;\n\nfunction forcesize(w, h)\n{\n\tif (w != h) {\n\t\th = w;\n\t\tbox.message(\"size\", w, h);\n\t}\n}\nforcesize.local = 1;\n\nfunction onresize(w, h)\n{\n\tforcesize(w, h);\n\tmgraphics.redraw();\n}\nonresize.local = 1;\n\n// アニメーション用のタイマー\nfunction loadbang()\n{\n\tif (_animate) {\n\t\tvar task = new Task(animate_tick, this);\n\t\ttask.interval = 50;\n\t\ttask.repeat();\n\t}\n}\n\nfunction animate_tick()\n{\n\tmgraphics.redraw();\n}",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
 ],
		"lines" : [ 			{
				"patchline" : 				{
					"destination" : [ "obj-22", 0 ],
					"source" : [ "obj-1", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-15", 1 ],
					"order" : 0,
					"source" : [ "obj-10", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-17", 0 ],
					"order" : 1,
					"source" : [ "obj-10", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-10", 0 ],
					"source" : [ "obj-11", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-11", 0 ],
					"source" : [ "obj-13", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-18", 1 ],
					"source" : [ "obj-16", 1 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-18", 0 ],
					"source" : [ "obj-16", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-16", 1 ],
					"source" : [ "obj-17", 1 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-16", 0 ],
					"source" : [ "obj-17", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-11", 1 ],
					"source" : [ "obj-19", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-19", 0 ],
					"source" : [ "obj-21", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-21", 0 ],
					"source" : [ "obj-22", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-16", 2 ],
					"order" : 0,
					"source" : [ "obj-23", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-25", 1 ],
					"order" : 1,
					"source" : [ "obj-23", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-23", 0 ],
					"order" : 0,
					"source" : [ "obj-6", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-8", 1 ],
					"order" : 1,
					"source" : [ "obj-6", 0 ]
				}

			}
 ],
		"originid" : "pat-310",
		"parameters" : 		{
			"parameterbanks" : 			{
				"0" : 				{
					"index" : 0,
					"name" : "",
					"parameters" : [ "-", "-", "-", "-", "-", "-", "-", "-" ]
				}

			}
,
			"inherited_shortname" : 1
		}
,
		"dependency_cache" : [ 			{
				"name" : "v8ui_default.js",
				"bootpath" : "C74:/jsui",
				"type" : "TEXT",
				"implicit" : 1
			}
 ],
		"autosave" : 0
	}

}
