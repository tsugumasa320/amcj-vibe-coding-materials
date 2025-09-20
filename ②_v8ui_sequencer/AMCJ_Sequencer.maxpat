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
		"rect" : [ 0.0, 0.0, 1000.0, 780.0 ],
		"gridsize" : [ 15.0, 15.0 ],
		"boxes" : [ 			{
				"box" : 				{
					"fontsize" : 10.0,
					"id" : "obj-54",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 471.0, 672.0, 184.0, 18.0 ],
					"presentation_linecount" : 9,
					"text" : "ノート番号, ベロシティ, ステップ, 行",
					"textjustification" : 1
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-53",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 266.0, 336.0, 35.0, 20.0 ],
					"text" : "stop",
					"textjustification" : 1
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-52",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 231.0, 336.0, 35.0, 20.0 ],
					"text" : "play",
					"textjustification" : 1
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-50",
					"maxclass" : "newobj",
					"numinlets" : 6,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 124.0, 302.0, 107.0, 22.0 ],
					"text" : "scale 0. 1. 1. 1000"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-49",
					"maxclass" : "newobj",
					"numinlets" : 6,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 231.0, 877.0, 120.0, 22.0 ],
					"text" : "scale 0. 1. 100. 1000"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-48",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 269.0, 359.0, 29.5, 22.0 ],
					"text" : "0"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-46",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 0,
					"patching_rect" : [ 80.0, 722.0, 49.0, 22.0 ],
					"text" : "noteout"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-45",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 2,
					"outlettype" : [ "float", "float" ],
					"patching_rect" : [ 80.0, 676.0, 85.0, 22.0 ],
					"text" : "makenote 100"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-44",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 4,
					"outlettype" : [ "int", "int", "int", "int" ],
					"patching_rect" : [ 80.0, 638.0, 71.0, 22.0 ],
					"text" : "unpack i i i i"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-43",
					"maxclass" : "toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 80.0, 324.0, 24.0, 24.0 ],
					"svg" : ""
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-41",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ],
					"patching_rect" : [ 80.0, 359.0, 63.0, 22.0 ],
					"text" : "metro 500"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-40",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 234.0, 359.0, 29.5, 22.0 ],
					"text" : "1"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-30",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 514.0, 638.0, 83.0, 22.0 ],
					"presentation_linecount" : 2,
					"text" : "72 98 5 7"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-31",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 161.0, 359.0, 49.0, 22.0 ],
					"text" : "open"
				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-32",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 80.0, 394.0, 521.0, 217.0 ],
					"textfile" : 					{
						"text" : "/* 16-Step MIDI Sequencer for Max v8ui */\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\n// Sequencer data\nvar steps = 16;\nvar rows = 8; // Number of note rows\nvar sequence = [];\nvar velocities = [];\nvar currentStep = 0;\nvar isPlaying = false;\nvar selectedRow = -1;\nvar selectedStep = -1;\nvar hoveredStep = -1;\nvar hoveredRow = -1;\n\n// Visual settings\nvar stepWidth;\nvar stepHeight;\nvar gridLeft = 60;\nvar gridTop = 80;\nvar gridRight = 20;\nvar gridBottom = 60;\n\n// Note mapping (C3 to C4)\nvar noteMappings = [\n    {note: 60, name: \"C3\"},\n    {note: 62, name: \"D3\"},\n    {note: 64, name: \"E3\"},\n    {note: 65, name: \"F3\"},\n    {note: 67, name: \"G3\"},\n    {note: 69, name: \"A3\"},\n    {note: 71, name: \"B3\"},\n    {note: 72, name: \"C4\"}\n];\n\n// Colors\nvar colorScheme = {\n    bg: [0.05, 0.05, 0.08, 1],\n    grid: [0.2, 0.2, 0.25, 1],\n    gridLine: [0.3, 0.3, 0.35, 0.5],\n    stepOff: [0.15, 0.15, 0.2, 1],\n    stepOn: [0.3, 0.7, 1, 1],\n    stepActive: [1, 0.9, 0.3, 1],\n    playhead: [1, 0.3, 0.3, 0.8],\n    text: [0.8, 0.8, 0.8, 1],\n    hover: [0.4, 0.4, 0.5, 1],\n    velocity: [0.8, 0.3, 0.3, 1]\n};\n\n// Initialize sequence\nfunction initSequence() {\n    sequence = [];\n    velocities = [];\n    for (var i = 0; i < steps; i++) {\n        sequence[i] = [];\n        velocities[i] = [];\n        for (var j = 0; j < rows; j++) {\n            sequence[i][j] = 0;\n            velocities[i][j] = 100;\n        }\n    }\n}\n\ninitSequence();\n\n// Animation variables\nvar animPhase = 0;\nvar flashTimers = [];\nfor (var i = 0; i < steps; i++) {\n    flashTimers[i] = 0;\n}\n\n// Animation task\nvar animTask = new Task(animate, this);\nanimTask.interval = 50;\nanimTask.repeat();\n\nfunction animate() {\n    animPhase += 0.1;\n    \n    // Update flash timers\n    for (var i = 0; i < steps; i++) {\n        if (flashTimers[i] > 0) {\n            flashTimers[i] -= 0.1;\n        }\n    }\n    \n    mgraphics.redraw();\n}\n\nfunction paint() {\n    var viewsize = mgraphics.size;\n    var width = viewsize[0];\n    var height = viewsize[1];\n    \n    // Calculate grid dimensions\n    var gridWidth = width - gridLeft - gridRight;\n    var gridHeight = height - gridTop - gridBottom;\n    stepWidth = gridWidth / steps;\n    stepHeight = gridHeight / rows;\n    \n    // Background\n    mgraphics.set_source_rgba(colorScheme.bg[0], colorScheme.bg[1], colorScheme.bg[2], colorScheme.bg[3]);\n    mgraphics.rectangle(0, 0, width, height);\n    mgraphics.fill();\n    \n    // Title\n    mgraphics.set_font_size(18);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"bold\");\n    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], colorScheme.text[3]);\n    mgraphics.move_to(gridLeft, 30);\n    mgraphics.show_text(\"16-STEP MIDI SEQUENCER\");\n    \n    // Transport info\n    mgraphics.set_font_size(12);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"normal\");\n    var statusText = isPlaying ? \"PLAYING\" : \"STOPPED\";\n    mgraphics.set_source_rgba(isPlaying ? 0.3 : 0.5, isPlaying ? 1 : 0.5, 0.3, 1);\n    mgraphics.move_to(width - 100, 30);\n    mgraphics.show_text(statusText);\n    \n    // Current step indicator\n    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);\n    mgraphics.move_to(width - 100, 50);\n    mgraphics.show_text(\"STEP: \" + (currentStep + 1));\n    \n    // Draw grid background\n    mgraphics.set_source_rgba(colorScheme.grid[0], colorScheme.grid[1], colorScheme.grid[2], colorScheme.grid[3]);\n    mgraphics.rectangle(gridLeft, gridTop, gridWidth, gridHeight);\n    mgraphics.fill();\n    \n    // Draw playhead\n    if (isPlaying) {\n        var playheadX = gridLeft + currentStep * stepWidth;\n        \n        // Playhead glow\n        for (var i = 3; i > 0; i--) {\n            var alpha = 0.1 * (4 - i) / 4;\n            mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], alpha);\n            mgraphics.rectangle(playheadX - i, gridTop, stepWidth + i * 2, gridHeight);\n            mgraphics.fill();\n        }\n        \n        // Playhead line\n        mgraphics.set_line_width(2);\n        mgraphics.set_source_rgba(colorScheme.playhead[0], colorScheme.playhead[1], colorScheme.playhead[2], colorScheme.playhead[3]);\n        mgraphics.move_to(playheadX + stepWidth / 2, gridTop - 10);\n        mgraphics.line_to(playheadX + stepWidth / 2, gridTop + gridHeight + 10);\n        mgraphics.stroke();\n    }\n    \n    // Draw steps\n    for (var step = 0; step < steps; step++) {\n        var x = gridLeft + step * stepWidth;\n        \n        // Step number\n        mgraphics.set_font_size(10);\n        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.6);\n        var stepNum = (step + 1).toString();\n        var textWidth = mgraphics.text_measure(stepNum)[0];\n        mgraphics.move_to(x + stepWidth / 2 - textWidth / 2, gridTop - 5);\n        mgraphics.show_text(stepNum);\n        \n        // Beat marker (every 4 steps)\n        if (step % 4 === 0) {\n            mgraphics.set_line_width(2);\n            mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], 0.8);\n        } else {\n            mgraphics.set_line_width(1);\n            mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], colorScheme.gridLine[3]);\n        }\n        mgraphics.move_to(x, gridTop);\n        mgraphics.line_to(x, gridTop + gridHeight);\n        mgraphics.stroke();\n        \n        for (var row = 0; row < rows; row++) {\n            var y = gridTop + row * stepHeight;\n            var isActive = sequence[step][row] > 0;\n            var isHovered = (hoveredStep === step && hoveredRow === row);\n            var isCurrentStep = (currentStep === step && isPlaying);\n            \n            // Step background\n            if (isHovered) {\n                mgraphics.set_source_rgba(colorScheme.hover[0], colorScheme.hover[1], colorScheme.hover[2], colorScheme.hover[3]);\n            } else if (isActive) {\n                if (isCurrentStep && flashTimers[step] > 0) {\n                    // Flash effect when playing\n                    var flash = Math.sin(flashTimers[step] * Math.PI) * 0.5;\n                    mgraphics.set_source_rgba(\n                        colorScheme.stepActive[0], \n                        colorScheme.stepActive[1], \n                        colorScheme.stepActive[2], \n                        colorScheme.stepActive[3] * (0.5 + flash)\n                    );\n                } else {\n                    mgraphics.set_source_rgba(colorScheme.stepOn[0], colorScheme.stepOn[1], colorScheme.stepOn[2], colorScheme.stepOn[3]);\n                }\n            } else {\n                mgraphics.set_source_rgba(colorScheme.stepOff[0], colorScheme.stepOff[1], colorScheme.stepOff[2], colorScheme.stepOff[3]);\n            }\n            \n            var padding = 2;\n            mgraphics.rectangle(x + padding, y + padding, stepWidth - padding * 2, stepHeight - padding * 2);\n            mgraphics.fill();\n            \n            // Velocity indicator for active steps\n            if (isActive) {\n                var velHeight = (stepHeight - padding * 4) * (velocities[step][row] / 127);\n                mgraphics.set_source_rgba(colorScheme.velocity[0], colorScheme.velocity[1], colorScheme.velocity[2], 0.6);\n                mgraphics.rectangle(x + padding + 2, y + stepHeight - padding - velHeight, 4, velHeight);\n                mgraphics.fill();\n                \n                // Velocity text\n                if (isHovered) {\n                    mgraphics.set_font_size(8);\n                    mgraphics.set_source_rgba(1, 1, 1, 0.8);\n                    mgraphics.move_to(x + stepWidth / 2 - 10, y + stepHeight / 2 + 3);\n                    mgraphics.show_text(\"v\" + velocities[step][row]);\n                }\n            }\n        }\n    }\n    \n    // Draw horizontal grid lines\n    mgraphics.set_line_width(1);\n    for (var row = 0; row <= rows; row++) {\n        var y = gridTop + row * stepHeight;\n        mgraphics.set_source_rgba(colorScheme.gridLine[0], colorScheme.gridLine[1], colorScheme.gridLine[2], colorScheme.gridLine[3]);\n        mgraphics.move_to(gridLeft, y);\n        mgraphics.line_to(gridLeft + gridWidth, y);\n        mgraphics.stroke();\n    }\n    \n    // Draw note labels\n    mgraphics.set_font_size(11);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"normal\");\n    for (var row = 0; row < rows; row++) {\n        var y = gridTop + row * stepHeight + stepHeight / 2 + 4;\n        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], colorScheme.text[3]);\n        mgraphics.move_to(10, y);\n        mgraphics.show_text(noteMappings[row].name);\n        \n        // MIDI note number\n        mgraphics.set_font_size(9);\n        mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);\n        mgraphics.move_to(35, y);\n        mgraphics.show_text(\"(\" + noteMappings[row].note + \")\");\n    }\n    \n    // Control buttons area\n    var buttonY = height - 40;\n    \n    // Clear button\n    drawButton(gridLeft, buttonY, 60, 25, \"CLEAR\", [0.8, 0.2, 0.2, 1]);\n    \n    // Random button\n    drawButton(gridLeft + 70, buttonY, 60, 25, \"RANDOM\", [0.2, 0.6, 0.8, 1]);\n    \n    // Instructions\n    mgraphics.set_font_size(10);\n    mgraphics.set_source_rgba(colorScheme.text[0], colorScheme.text[1], colorScheme.text[2], 0.5);\n    mgraphics.move_to(gridLeft + 150, buttonY + 15);\n    mgraphics.show_text(\"Click: Toggle | Shift+Click: Set Velocity | Cmd+Click: Solo Step\");\n}\n\nfunction drawButton(x, y, w, h, label, color) {\n    mgraphics.set_source_rgba(color[0] * 0.3, color[1] * 0.3, color[2] * 0.3, 1);\n    mgraphics.rectangle(x, y, w, h);\n    mgraphics.fill();\n    \n    mgraphics.set_line_width(1);\n    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);\n    mgraphics.rectangle(x, y, w, h);\n    mgraphics.stroke();\n    \n    mgraphics.set_font_size(10);\n    mgraphics.set_source_rgba(color[0], color[1], color[2], color[3]);\n    var textWidth = mgraphics.text_measure(label)[0];\n    mgraphics.move_to(x + w/2 - textWidth/2, y + h/2 + 3);\n    mgraphics.show_text(label);\n}\n\n// Inlet handlers\nfunction msg_int(v) {\n    // Use for transport control: 1 = play, 0 = stop\n    if (inlet === 0) {\n        isPlaying = v > 0;\n        if (!isPlaying) {\n            currentStep = 0;\n        }\n        mgraphics.redraw();\n    }\n}\n\nfunction bang() {\n    // Advance to next step\n    if (isPlaying) {\n        // Output current step's notes\n        for (var row = 0; row < rows; row++) {\n            if (sequence[currentStep][row] > 0) {\n                // Output format: [note, velocity, step, row]\n                outlet(0, [noteMappings[row].note, velocities[currentStep][row], currentStep, row]);\n                flashTimers[currentStep] = 1;\n            }\n        }\n        \n        currentStep = (currentStep + 1) % steps;\n        mgraphics.redraw();\n    }\n}\n\nfunction clear() {\n    initSequence();\n    mgraphics.redraw();\n}\n\nfunction random() {\n    for (var step = 0; step < steps; step++) {\n        for (var row = 0; row < rows; row++) {\n            sequence[step][row] = Math.random() > 0.7 ? 1 : 0;\n            velocities[step][row] = 60 + Math.floor(Math.random() * 67);\n        }\n    }\n    mgraphics.redraw();\n}\n\nfunction reset() {\n    currentStep = 0;\n    mgraphics.redraw();\n}\n\n// Mouse interaction\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n    var viewsize = mgraphics.size;\n    var width = viewsize[0];\n    var height = viewsize[1];\n    var buttonY = height - 40;\n    \n    // Check button clicks\n    if (y >= buttonY && y <= buttonY + 25) {\n        if (x >= gridLeft && x <= gridLeft + 60) {\n            clear();\n            return;\n        } else if (x >= gridLeft + 70 && x <= gridLeft + 130) {\n            random();\n            return;\n        }\n    }\n    \n    // Check grid clicks\n    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&\n        y >= gridTop && y <= gridTop + (rows * stepHeight)) {\n        \n        var step = Math.floor((x - gridLeft) / stepWidth);\n        var row = Math.floor((y - gridTop) / stepHeight);\n        \n        if (step >= 0 && step < steps && row >= 0 && row < rows) {\n            if (cmd) {\n                // Cmd+Click: Solo this step\n                for (var i = 0; i < steps; i++) {\n                    for (var j = 0; j < rows; j++) {\n                        sequence[i][j] = (i === step && j === row) ? 1 : 0;\n                    }\n                }\n            } else if (shift) {\n                // Shift+Click: Adjust velocity\n                if (sequence[step][row] === 0) {\n                    sequence[step][row] = 1;\n                }\n                velocities[step][row] = Math.floor(Math.random() * 64) + 64;\n            } else {\n                // Regular click: Toggle\n                sequence[step][row] = sequence[step][row] > 0 ? 0 : 1;\n            }\n            \n            selectedStep = step;\n            selectedRow = row;\n            mgraphics.redraw();\n        }\n    }\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {\n    // Allow dragging to paint multiple steps\n    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&\n        y >= gridTop && y <= gridTop + (rows * stepHeight)) {\n        \n        var step = Math.floor((x - gridLeft) / stepWidth);\n        var row = Math.floor((y - gridTop) / stepHeight);\n        \n        if (step >= 0 && step < steps && row >= 0 && row < rows) {\n            if (step !== selectedStep || row !== selectedRow) {\n                sequence[step][row] = 1;\n                selectedStep = step;\n                selectedRow = row;\n                mgraphics.redraw();\n            }\n        }\n    }\n}\nondrag.local = 1;\n\nfunction onidle(x, y, but, cmd, shift, capslock, option, ctrl) {\n    // Track mouse hover\n    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&\n        y >= gridTop && y <= gridTop + (rows * stepHeight)) {\n        \n        var step = Math.floor((x - gridLeft) / stepWidth);\n        var row = Math.floor((y - gridTop) / stepHeight);\n        \n        if (step !== hoveredStep || row !== hoveredRow) {\n            hoveredStep = step;\n            hoveredRow = row;\n            mgraphics.redraw();\n        }\n    } else {\n        if (hoveredStep !== -1 || hoveredRow !== -1) {\n            hoveredStep = -1;\n            hoveredRow = -1;\n            mgraphics.redraw();\n        }\n    }\n}\nonidle.local = 1;\n\nfunction onidleout() {\n    hoveredStep = -1;\n    hoveredRow = -1;\n    mgraphics.redraw();\n}\nonidleout.local = 1;\n\nfunction ondblclick(x, y) {\n    // Double-click to clear a column\n    if (x >= gridLeft && x <= gridLeft + (steps * stepWidth) &&\n        y >= gridTop && y <= gridTop + (rows * stepHeight)) {\n        \n        var step = Math.floor((x - gridLeft) / stepWidth);\n        \n        if (step >= 0 && step < steps) {\n            for (var row = 0; row < rows; row++) {\n                sequence[step][row] = 0;\n            }\n            mgraphics.redraw();\n        }\n    }\n}\nondblclick.local = 1;\n\nfunction onresize(w, h) {\n    mgraphics.redraw();\n}\nonresize.local = 1;\n\n// Save/Load state\nfunction getvalueof() {\n    var state = {\n        sequence: sequence,\n        velocities: velocities\n    };\n    return state;\n}\n\nfunction setvalueof(v) {\n    if (v.sequence) sequence = v.sequence;\n    if (v.velocities) velocities = v.velocities;\n    mgraphics.redraw();\n}\n\n// Cleanup\nfunction notifydeleted() {\n    animTask.cancel();\n}\nnotifydeleted.local = 1;",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
, 			{
				"box" : 				{
					"id" : "obj-27",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 400.0, 877.0, 50.0, 22.0 ],
					"text" : "0"
				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-29",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 231.0, 642.0, 219.0, 219.0 ],
					"textfile" : 					{
						"text" : "/* AI Neural Network Slider - Generative AI Aesthetic */\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\nvar val = 0.5;\nvar _range = 1.;\nvar _orientation = \"horizontal\"; // horizontal or vertical\nvar neurons = [];\nvar dataPoints = [];\nvar connections = [];\nvar morphPhase = 0;\nvar glitchTimer = 0;\nvar matrixRain = [];\nvar pulseWave = 0;\nvar tokenFlow = [];\n\n// Initialize neural network nodes\nfunction initNeurons() {\n    neurons = [];\n    for (var i = 0; i < 12; i++) {\n        neurons.push({\n            x: Math.random(),\n            y: Math.random(),\n            size: 3 + Math.random() * 4,\n            activation: Math.random(),\n            targetActivation: Math.random(),\n            phase: Math.random() * Math.PI * 2,\n            connections: []\n        });\n    }\n    \n    // Create connections between neurons\n    for (var i = 0; i < neurons.length; i++) {\n        for (var j = i + 1; j < neurons.length; j++) {\n            if (Math.random() > 0.7) {\n                neurons[i].connections.push(j);\n            }\n        }\n    }\n}\n\n// Initialize data flow particles\nfunction initDataFlow() {\n    dataPoints = [];\n    for (var i = 0; i < 30; i++) {\n        dataPoints.push({\n            x: Math.random(),\n            y: Math.random(),\n            vx: (Math.random() - 0.5) * 0.02,\n            vy: (Math.random() - 0.5) * 0.02,\n            size: 1 + Math.random() * 2,\n            life: Math.random(),\n            binary: Math.random() > 0.5 ? \"1\" : \"0\"\n        });\n    }\n}\n\n// Initialize matrix rain effect\nfunction initMatrixRain() {\n    matrixRain = [];\n    for (var i = 0; i < 20; i++) {\n        matrixRain.push({\n            x: Math.random(),\n            y: Math.random(),\n            speed: 0.01 + Math.random() * 0.02,\n            chars: generateAIChars(),\n            opacity: Math.random()\n        });\n    }\n}\n\n// Generate AI-themed characters\nfunction generateAIChars() {\n    var aiChars = [\"0\", \"1\", \"∇\", \"∂\", \"Σ\", \"θ\", \"λ\", \"α\", \"β\", \"γ\", \"δ\", \"μ\", \"σ\"];\n    var result = \"\";\n    for (var i = 0; i < 5; i++) {\n        result += aiChars[Math.floor(Math.random() * aiChars.length)];\n    }\n    return result;\n}\n\n// Initialize token flow\nfunction initTokenFlow() {\n    tokenFlow = [];\n    for (var i = 0; i < 8; i++) {\n        tokenFlow.push({\n            position: Math.random(),\n            speed: 0.01 + Math.random() * 0.02,\n            size: 8 + Math.random() * 4,\n            token: \"[\" + Math.floor(Math.random() * 9999) + \"]\"\n        });\n    }\n}\n\n// Initialize all systems\ninitNeurons();\ninitDataFlow();\ninitMatrixRain();\ninitTokenFlow();\n\n// Animation task\nvar animTask = new Task(animate, this);\nanimTask.interval = 40;\nanimTask.repeat();\n\nfunction animate() {\n    morphPhase += 0.05;\n    pulseWave += 0.1;\n    glitchTimer = (glitchTimer + 1) % 100;\n    \n    // Update neurons\n    for (var i = 0; i < neurons.length; i++) {\n        var n = neurons[i];\n        n.phase += 0.05;\n        n.activation = n.activation * 0.9 + n.targetActivation * 0.1;\n        if (Math.random() > 0.95) {\n            n.targetActivation = Math.random();\n        }\n        \n        // Influence by slider value\n        if (Math.abs(n.x - val) < 0.2) {\n            n.activation = n.activation * 0.7 + 1.0 * 0.3;\n        }\n    }\n    \n    // Update data points\n    for (var i = 0; i < dataPoints.length; i++) {\n        var d = dataPoints[i];\n        d.x += d.vx;\n        d.y += d.vy;\n        d.life -= 0.01;\n        \n        // Wrap around\n        if (d.x < 0) d.x = 1;\n        if (d.x > 1) d.x = 0;\n        if (d.y < 0) d.y = 1;\n        if (d.y > 1) d.y = 0;\n        \n        // Respawn dead particles\n        if (d.life <= 0) {\n            d.life = 1;\n            d.x = val + (Math.random() - 0.5) * 0.1;\n            d.y = Math.random();\n            d.binary = Math.random() > 0.5 ? \"1\" : \"0\";\n        }\n        \n        // Attract to slider value\n        d.vx += (val - d.x) * 0.001;\n    }\n    \n    // Update matrix rain\n    for (var i = 0; i < matrixRain.length; i++) {\n        var m = matrixRain[i];\n        m.y += m.speed;\n        if (m.y > 1) {\n            m.y = 0;\n            m.x = Math.random();\n            m.chars = generateAIChars();\n        }\n        m.opacity = 0.3 + Math.sin(morphPhase + i) * 0.3;\n    }\n    \n    // Update token flow\n    for (var i = 0; i < tokenFlow.length; i++) {\n        var t = tokenFlow[i];\n        t.position += t.speed;\n        if (t.position > 1) {\n            t.position = 0;\n            t.token = \"[\" + Math.floor(Math.random() * 9999) + \"]\";\n        }\n    }\n    \n    mgraphics.redraw();\n}\n\nfunction paint() {\n    var viewsize = mgraphics.size;\n    var width = viewsize[0];\n    var height = viewsize[1];\n    \n    // Dark AI background\n    mgraphics.set_source_rgba(0.02, 0.02, 0.03, 1);\n    mgraphics.rectangle(0, 0, width, height);\n    mgraphics.fill();\n    \n    // Grid pattern (neural network substrate)\n    mgraphics.set_line_width(0.5);\n    mgraphics.set_source_rgba(0, 0.3, 0.4, 0.1);\n    var gridSize = 20;\n    for (var i = 0; i <= width; i += gridSize) {\n        mgraphics.move_to(i, 0);\n        mgraphics.line_to(i, height);\n        mgraphics.stroke();\n    }\n    for (var j = 0; j <= height; j += gridSize) {\n        mgraphics.move_to(0, j);\n        mgraphics.line_to(width, j);\n        mgraphics.stroke();\n    }\n    \n    // Matrix rain background\n    mgraphics.set_font_size(8);\n    mgraphics.select_font_face(\"Courier\", \"normal\", \"normal\");\n    for (var i = 0; i < matrixRain.length; i++) {\n        var m = matrixRain[i];\n        mgraphics.set_source_rgba(0, 0.7, 0.3, m.opacity * 0.3);\n        mgraphics.move_to(m.x * width, m.y * height);\n        mgraphics.show_text(m.chars);\n    }\n    \n    // Neural network connections\n    mgraphics.set_line_width(0.5);\n    for (var i = 0; i < neurons.length; i++) {\n        var n1 = neurons[i];\n        for (var j = 0; j < n1.connections.length; j++) {\n            var n2 = neurons[n1.connections[j]];\n            var strength = (n1.activation + n2.activation) * 0.5;\n            mgraphics.set_source_rgba(0, 0.6, 0.8, strength * 0.3);\n            mgraphics.move_to(n1.x * width, n1.y * height);\n            mgraphics.line_to(n2.x * width, n2.y * height);\n            mgraphics.stroke();\n        }\n    }\n    \n    // Draw neurons\n    for (var i = 0; i < neurons.length; i++) {\n        var n = neurons[i];\n        var nx = n.x * width;\n        var ny = n.y * height;\n        \n        // Neuron glow\n        var glowSize = n.size * (1 + Math.sin(n.phase) * 0.3);\n        mgraphics.set_source_rgba(0, 0.5, 1, n.activation * 0.2);\n        mgraphics.arc(nx, ny, glowSize * 2, 0, Math.PI * 2);\n        mgraphics.fill();\n        \n        // Neuron core\n        mgraphics.set_source_rgba(0.2, 0.6, 1, n.activation * 0.8);\n        mgraphics.arc(nx, ny, n.size, 0, Math.PI * 2);\n        mgraphics.fill();\n        \n        // Neuron center\n        mgraphics.set_source_rgba(1, 1, 1, n.activation * 0.9);\n        mgraphics.arc(nx, ny, n.size * 0.3, 0, Math.PI * 2);\n        mgraphics.fill();\n    }\n    \n    // Main slider track\n    var sliderY = height * 0.5;\n    var sliderLeft = width * 0.1;\n    var sliderRight = width * 0.9;\n    var sliderWidth = sliderRight - sliderLeft;\n    \n    // Track background with gradient simulation\n    for (var i = 0; i < 10; i++) {\n        var alpha = 0.05 * (10 - i) / 10;\n        var trackHeight = 20 + i * 2;\n        mgraphics.set_source_rgba(0, 0.2, 0.3, alpha);\n        mgraphics.rectangle(sliderLeft, sliderY - trackHeight/2, sliderWidth, trackHeight);\n        mgraphics.fill();\n    }\n    \n    // Main track\n    mgraphics.set_source_rgba(0.05, 0.1, 0.15, 0.9);\n    mgraphics.rectangle(sliderLeft, sliderY - 10, sliderWidth, 20);\n    mgraphics.fill();\n    \n    // Track border\n    mgraphics.set_line_width(1);\n    mgraphics.set_source_rgba(0, 0.5, 0.7, 0.5);\n    mgraphics.rectangle(sliderLeft, sliderY - 10, sliderWidth, 20);\n    mgraphics.stroke();\n    \n    // Token flow on track\n    mgraphics.set_font_size(10);\n    mgraphics.select_font_face(\"Courier\", \"normal\", \"bold\");\n    for (var i = 0; i < tokenFlow.length; i++) {\n        var t = tokenFlow[i];\n        var tokenX = sliderLeft + t.position * sliderWidth;\n        var tokenAlpha = 0.3 + Math.sin(pulseWave + i * 2) * 0.2;\n        mgraphics.set_source_rgba(0, 0.8, 0.5, tokenAlpha);\n        mgraphics.move_to(tokenX - 20, sliderY + 3);\n        mgraphics.show_text(t.token);\n    }\n    \n    // Value fill (latent space representation)\n    var fillWidth = sliderWidth * val;\n    \n    // Multi-layer fill for depth\n    for (var layer = 0; layer < 3; layer++) {\n        var layerAlpha = 0.3 - layer * 0.1;\n        var segments = 30;\n        for (var i = 0; i < segments; i++) {\n            var segX = sliderLeft + (fillWidth / segments) * i;\n            var segWidth = fillWidth / segments;\n            var hue = i / segments;\n            \n            // Color morphing through latent space\n            var r = 0.1 + hue * 0.3;\n            var g = 0.5 + Math.sin(morphPhase + i * 0.2) * 0.3;\n            var b = 0.8 - hue * 0.3;\n            \n            mgraphics.set_source_rgba(r, g, b, layerAlpha);\n            mgraphics.rectangle(segX, sliderY - 8 + layer * 2, segWidth + 1, 16 - layer * 4);\n            mgraphics.fill();\n        }\n    }\n    \n    // Data particles flowing through slider\n    for (var i = 0; i < dataPoints.length; i++) {\n        var d = dataPoints[i];\n        var px = d.x * width;\n        var py = d.y * height;\n        \n        // Draw only particles near the slider\n        if (Math.abs(py - sliderY) < 30) {\n            mgraphics.set_source_rgba(0, 1, 0.5, d.life * 0.6);\n            mgraphics.set_font_size(8);\n            mgraphics.move_to(px, py);\n            mgraphics.show_text(d.binary);\n        }\n    }\n    \n    // Slider handle (transformer attention head)\n    var handleX = sliderLeft + sliderWidth * val;\n    \n    // Handle glow effect\n    for (var i = 5; i > 0; i--) {\n        var glowAlpha = 0.1 * (6 - i) / 6;\n        var glowSize = 15 + i * 3;\n        mgraphics.set_source_rgba(0, 0.8, 1, glowAlpha);\n        mgraphics.arc(handleX, sliderY, glowSize, 0, Math.PI * 2);\n        mgraphics.fill();\n    }\n    \n    // Handle structure (multi-layer)\n    // Outer ring\n    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.8);\n    mgraphics.arc(handleX, sliderY, 12, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Middle ring\n    mgraphics.set_source_rgba(0.1, 0.5, 0.8, 0.9);\n    mgraphics.arc(handleX, sliderY, 10, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Inner core (pulsing)\n    var coreSize = 6 + Math.sin(pulseWave) * 2;\n    mgraphics.set_source_rgba(0.5, 0.9, 1, 1);\n    mgraphics.arc(handleX, sliderY, coreSize, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Center dot\n    mgraphics.set_source_rgba(1, 1, 1, 0.9);\n    mgraphics.arc(handleX, sliderY, 2, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Attention lines from handle\n    var lineCount = 8;\n    for (var i = 0; i < lineCount; i++) {\n        var angle = (Math.PI * 2 / lineCount) * i + morphPhase * 0.5;\n        var lineLength = 20 + Math.sin(pulseWave + i) * 5;\n        var x1 = handleX + Math.cos(angle) * 15;\n        var y1 = sliderY + Math.sin(angle) * 15;\n        var x2 = handleX + Math.cos(angle) * lineLength;\n        var y2 = sliderY + Math.sin(angle) * lineLength;\n        \n        mgraphics.set_line_width(0.5);\n        mgraphics.set_source_rgba(0, 0.8, 1, 0.3);\n        mgraphics.move_to(x1, y1);\n        mgraphics.line_to(x2, y2);\n        mgraphics.stroke();\n    }\n    \n    // Value display (neural activation level)\n    mgraphics.set_font_size(14);\n    mgraphics.select_font_face(\"Courier\", \"normal\", \"bold\");\n    \n    var displayValue = (val * 100).toFixed(1);\n    var labelText = \"ACTIVATION: \" + displayValue + \"%\";\n    \n    // Text background\n    var textWidth = mgraphics.text_measure(labelText)[0];\n    mgraphics.set_source_rgba(0, 0, 0, 0.6);\n    mgraphics.rectangle(handleX - textWidth/2 - 5, sliderY - 35, textWidth + 10, 20);\n    mgraphics.fill();\n    \n    // Text with glow\n    mgraphics.set_source_rgba(0, 1, 0.8, 0.5);\n    mgraphics.move_to(handleX - textWidth/2 - 1, sliderY - 20);\n    mgraphics.show_text(labelText);\n    mgraphics.set_source_rgba(0.5, 1, 1, 1);\n    mgraphics.move_to(handleX - textWidth/2, sliderY - 21);\n    mgraphics.show_text(labelText);\n    \n    // Glitch effect overlay\n    if (glitchTimer > 95) {\n        mgraphics.set_source_rgba(0, 1, 1, 0.1);\n        mgraphics.rectangle(0, Math.random() * height, width, 2);\n        mgraphics.fill();\n        mgraphics.set_source_rgba(1, 0, 1, 0.1);\n        mgraphics.rectangle(Math.random() * width, 0, 2, height);\n        mgraphics.fill();\n    }\n    \n    // AI model info overlay\n    mgraphics.set_font_size(10);\n    mgraphics.select_font_face(\"Courier\", \"normal\", \"normal\");\n    mgraphics.set_source_rgba(0, 0.6, 0.4, 0.4);\n    mgraphics.move_to(10, 20);\n    mgraphics.show_text(\"NEURAL.SLIDER.v2\");\n    mgraphics.move_to(10, 35);\n    mgraphics.show_text(\"LATENT DIM: \" + Math.floor(val * 512));\n    mgraphics.move_to(10, height - 10);\n    mgraphics.show_text(\"TOKENS: \" + Math.floor(morphPhase * 100 % 1000));\n    \n    // Convergence indicator\n    var convergence = Math.abs(Math.sin(morphPhase * 0.5));\n    mgraphics.move_to(width - 120, 20);\n    mgraphics.show_text(\"LOSS: \" + convergence.toFixed(4));\n}\n\nfunction bang() {\n    mgraphics.redraw();\n    outlet(0, val);\n}\n\nfunction msg_float(v) {\n    val = Math.min(Math.max(0, v), 1);\n    notifyclients();\n    bang();\n}\n\nfunction set(v) {\n    val = Math.min(Math.max(0, v), 1);\n    notifyclients();\n    mgraphics.redraw();\n}\n\nfunction setvalueof(v) {\n    msg_float(v);\n}\n\nfunction getvalueof() {\n    return val;\n}\n\n// Mouse interaction\nvar isDragging = false;\nvar last_x = 0;\nvar last_y = 0;\n\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n    var viewsize = mgraphics.size;\n    var width = viewsize[0];\n    var height = viewsize[1];\n    var sliderLeft = width * 0.1;\n    var sliderRight = width * 0.9;\n    var sliderWidth = sliderRight - sliderLeft;\n    \n    // Check if click is on slider track\n    if (x >= sliderLeft && x <= sliderRight && Math.abs(y - height * 0.5) < 30) {\n        isDragging = true;\n        var newVal = (x - sliderLeft) / sliderWidth;\n        msg_float(newVal);\n        \n        // Trigger neural activation burst\n        for (var i = 0; i < neurons.length; i++) {\n            neurons[i].targetActivation = 1.0;\n        }\n    }\n    \n    last_x = x;\n    last_y = y;\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {\n    if (isDragging) {\n        var viewsize = mgraphics.size;\n        var width = viewsize[0];\n        var sliderLeft = width * 0.1;\n        var sliderRight = width * 0.9;\n        var sliderWidth = sliderRight - sliderLeft;\n        \n        var newVal = (x - sliderLeft) / sliderWidth;\n        \n        if (shift) {\n            // Fine control\n            var delta = (x - last_x) / width * 0.1;\n            newVal = val + delta;\n        }\n        \n        msg_float(newVal);\n    }\n    \n    last_x = x;\n    last_y = y;\n}\nondrag.local = 1;\n\nfunction onidleout(x, y, but, cmd, shift, capslock, option, ctrl) {\n    isDragging = false;\n    \n    // Reset neural activations\n    for (var i = 0; i < neurons.length; i++) {\n        neurons[i].targetActivation = Math.random();\n    }\n}\nonidleout.local = 1;\n\nfunction ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n    msg_float(0.5); // Reset to center\n    \n    // Reinitialize particles for visual effect\n    initDataFlow();\n    initTokenFlow();\n}\nondblclick.local = 1;\n\nfunction onresize(w, h) {\n    mgraphics.redraw();\n}\nonresize.local = 1;\n\n// Cleanup\nfunction notifydeleted() {\n    animTask.cancel();\n}\nnotifydeleted.local = 1;",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
, 			{
				"box" : 				{
					"id" : "obj-26",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 243.0, 302.0, 50.0, 22.0 ],
					"text" : "0.31"
				}

			}
, 			{
				"box" : 				{
					"filename" : "none",
					"id" : "obj-22",
					"maxclass" : "v8ui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 124.0, 65.0, 219.0, 219.0 ],
					"textfile" : 					{
						"text" : "/* AMCJ Presentation - Flashy Custom Knob */\nmgraphics.init();\nmgraphics.autofill = 0;\nmgraphics.relative_coords = 0;\n\nvar val = 0;\nvar _range = 1.;\nvar _thickness = 60.;\nvar _degrees = 300.;\nvar pulse = 0;\nvar rotation = 0;\nvar hover = 0;\nvar particles = [];\n\n// Animation parameters\nvar animSpeed = 0.05;\nvar pulseSpeed = 0.1;\nvar particleCount = 12;\n\n// Initialize particles\nfunction initParticles() {\n    particles = [];\n    for (var i = 0; i < particleCount; i++) {\n        particles.push({\n            angle: Math.random() * Math.PI * 2,\n            radius: 0,\n            speed: 0.02 + Math.random() * 0.03,\n            size: 2 + Math.random() * 3,\n            alpha: 0,\n            color: Math.random()\n        });\n    }\n}\ninitParticles();\n\n// Task for animation\nvar tsk = new Task(animate, this);\ntsk.interval = 30;\ntsk.repeat();\n\nfunction animate() {\n    pulse += pulseSpeed;\n    rotation += animSpeed;\n    \n    // Update particles\n    for (var i = 0; i < particles.length; i++) {\n        var p = particles[i];\n        p.radius += p.speed;\n        p.angle += 0.02;\n        p.alpha = Math.max(0, 1 - p.radius);\n        \n        if (p.radius > 1) {\n            p.radius = 0;\n            p.angle = Math.random() * Math.PI * 2;\n            p.alpha = 1;\n        }\n    }\n    \n    mgraphics.redraw();\n}\n\nfunction paint() {\n    var viewsize = mgraphics.size;\n    var width = viewsize[0];\n    var height = viewsize[1];\n    var cx = width * 0.5;\n    var cy = height * 0.5;\n    var radius = width * 0.35;\n    \n    // Dark background with gradient effect\n    mgraphics.set_source_rgba(0.02, 0.02, 0.05, 1);\n    mgraphics.rectangle(0, 0, width, height);\n    mgraphics.fill();\n    \n    // Radial gradient background (simulated)\n    for (var i = 10; i > 0; i--) {\n        var alpha = 0.02 * (11 - i) / 11;\n        var r = width * 0.7 * (i / 10);\n        mgraphics.set_source_rgba(0, 0.3, 0.6, alpha);\n        mgraphics.arc(cx, cy, r, 0, Math.PI * 2);\n        mgraphics.fill();\n    }\n    \n    // Animated background rings\n    mgraphics.set_line_width(1);\n    for (var i = 0; i < 5; i++) {\n        var ringRadius = radius * (1.5 + Math.sin(rotation + i * 0.5) * 0.1);\n        var ringAlpha = 0.1 + Math.sin(pulse + i) * 0.05;\n        mgraphics.set_source_rgba(0, 0.6, 1, ringAlpha);\n        mgraphics.arc(cx, cy, ringRadius, 0, Math.PI * 2);\n        mgraphics.stroke();\n    }\n    \n    // Outer glow rings (multiple layers)\n    for (var i = 5; i > 0; i--) {\n        var glowRadius = radius * (1.1 + i * 0.03);\n        var glowAlpha = 0.15 * (6 - i) / 6;\n        mgraphics.set_source_rgba(0, 0.5, 1, glowAlpha);\n        mgraphics.set_line_width(2);\n        mgraphics.arc(cx, cy, glowRadius, 0, Math.PI * 2);\n        mgraphics.stroke();\n    }\n    \n    // Main track\n    var ndegrees = _degrees;\n    var start = (270 - ndegrees * 0.5) * (Math.PI / 180);\n    var end = (270 + ndegrees * 0.5) * (Math.PI / 180);\n    \n    // Track shadow\n    mgraphics.set_line_width(width * 0.085);\n    mgraphics.set_source_rgba(0, 0, 0, 0.6);\n    mgraphics.arc(cx, cy, radius * 0.98, start, end);\n    mgraphics.stroke();\n    \n    // Track background\n    mgraphics.set_line_width(width * 0.08);\n    mgraphics.set_source_rgba(0.05, 0.1, 0.15, 0.9);\n    mgraphics.arc(cx, cy, radius, start, end);\n    mgraphics.stroke();\n    \n    // Track inner highlight\n    mgraphics.set_line_width(width * 0.07);\n    mgraphics.set_source_rgba(0.1, 0.15, 0.2, 0.8);\n    mgraphics.arc(cx, cy, radius, start, end);\n    mgraphics.stroke();\n    \n    // Grid marks\n    var markCount = 20;\n    mgraphics.set_line_width(1);\n    for (var i = 0; i <= markCount; i++) {\n        var markAngle = start + (end - start) * (i / markCount);\n        var innerR = radius * 0.92;\n        var outerR = radius * 1.08;\n        var x1 = cx + Math.cos(markAngle) * innerR;\n        var y1 = cy + Math.sin(markAngle) * innerR;\n        var x2 = cx + Math.cos(markAngle) * outerR;\n        var y2 = cy + Math.sin(markAngle) * outerR;\n        \n        mgraphics.set_source_rgba(0.2, 0.4, 0.6, 0.3);\n        mgraphics.move_to(x1, y1);\n        mgraphics.line_to(x2, y2);\n        mgraphics.stroke();\n    }\n    \n    // Value arc\n    var prop = val / _range;\n    var valEnd = start + (end - start) * prop;\n    \n    // Value glow (multiple layers)\n    for (var i = 3; i > 0; i--) {\n        var glowWidth = width * (0.05 + i * 0.015);\n        var glowAlpha = 0.3 * (4 - i) / 4;\n        mgraphics.set_line_width(glowWidth);\n        mgraphics.set_source_rgba(0, 0.6, 1, glowAlpha);\n        mgraphics.arc(cx, cy, radius, start, valEnd);\n        mgraphics.stroke();\n    }\n    \n    // Main value arc with color gradient simulation\n    var segments = Math.floor(prop * 30);\n    for (var i = 0; i <= segments; i++) {\n        var segProp = i / 30;\n        if (segProp <= prop) {\n            var segStart = start + (end - start) * segProp;\n            var segEnd = Math.min(segStart + (end - start) / 30, valEnd);\n            \n            // Color transition from blue to cyan to white\n            var r = 0.2 * segProp;\n            var g = 0.4 + 0.6 * segProp;\n            var b = 1;\n            \n            mgraphics.set_line_width(width * 0.045);\n            mgraphics.set_source_rgba(r, g, b, 0.9);\n            mgraphics.arc(cx, cy, radius, segStart, segEnd);\n            mgraphics.stroke();\n        }\n    }\n    \n    // Value edge highlight\n    mgraphics.set_line_width(width * 0.015);\n    var highlightAlpha = 0.6 + Math.sin(pulse) * 0.3;\n    mgraphics.set_source_rgba(0.5, 1, 1, highlightAlpha);\n    mgraphics.arc(cx, cy, radius * 1.02, start, valEnd);\n    mgraphics.stroke();\n    \n    // LED dots with glow\n    var dotCount = 24;\n    for (var i = 0; i <= dotCount; i++) {\n        var dotProp = i / dotCount;\n        if (dotProp <= prop) {\n            var angle = start + (end - start) * dotProp;\n            var dotX = cx + Math.cos(angle) * radius;\n            var dotY = cy + Math.sin(angle) * radius;\n            \n            // Dot glow\n            var glowSize = width * 0.025;\n            var brightness = 0.5 + Math.sin(pulse + i * 0.3) * 0.5;\n            mgraphics.set_source_rgba(0, 0.8, 1, brightness * 0.3);\n            mgraphics.arc(dotX, dotY, glowSize, 0, Math.PI * 2);\n            mgraphics.fill();\n            \n            // Dot core\n            mgraphics.set_source_rgba(0.5, 1, 1, brightness);\n            mgraphics.arc(dotX, dotY, width * 0.012, 0, Math.PI * 2);\n            mgraphics.fill();\n        }\n    }\n    \n    // Center knob\n    // Outer ring\n    mgraphics.set_source_rgba(0, 0.4, 0.8, 0.3);\n    mgraphics.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);\n    mgraphics.set_line_width(2);\n    mgraphics.stroke();\n    \n    // Shadow\n    mgraphics.set_source_rgba(0, 0, 0, 0.4);\n    mgraphics.arc(cx + 2, cy + 2, radius * 0.45, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Base circles (gradient simulation)\n    for (var i = 10; i > 0; i--) {\n        var r = radius * 0.45 * (i / 10);\n        var brightness = 0.05 + 0.15 * (11 - i) / 11;\n        mgraphics.set_source_rgba(brightness, brightness * 1.2, brightness * 1.5, 1);\n        mgraphics.arc(cx, cy, r, 0, Math.PI * 2);\n        mgraphics.fill();\n    }\n    \n    // Inner details\n    mgraphics.set_line_width(2);\n    mgraphics.set_source_rgba(0, 0.6, 1, 0.4);\n    mgraphics.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);\n    mgraphics.stroke();\n    \n    mgraphics.set_line_width(1);\n    mgraphics.set_source_rgba(0.2, 0.8, 1, 0.6);\n    mgraphics.arc(cx, cy, radius * 0.38, 0, Math.PI * 2);\n    mgraphics.stroke();\n    \n    // Position indicator\n    var indicatorAngle = start + (end - start) * prop;\n    var indRadius = radius * 0.3;\n    var indX = cx + Math.cos(indicatorAngle) * indRadius;\n    var indY = cy + Math.sin(indicatorAngle) * indRadius;\n    \n    // Indicator trail\n    for (var i = 5; i > 0; i--) {\n        var trailAngle = indicatorAngle - i * 0.05;\n        var trailX = cx + Math.cos(trailAngle) * indRadius;\n        var trailY = cy + Math.sin(trailAngle) * indRadius;\n        var trailAlpha = 0.5 * (6 - i) / 6;\n        mgraphics.set_source_rgba(0, 1, 1, trailAlpha);\n        mgraphics.arc(trailX, trailY, width * 0.015, 0, Math.PI * 2);\n        mgraphics.fill();\n    }\n    \n    // Indicator glow\n    mgraphics.set_source_rgba(0, 1, 1, 0.3);\n    mgraphics.arc(indX, indY, width * 0.035, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Indicator core\n    mgraphics.set_source_rgba(1, 1, 1, 1);\n    mgraphics.arc(indX, indY, width * 0.018, 0, Math.PI * 2);\n    mgraphics.fill();\n    \n    // Value display\n    mgraphics.set_font_size(width * 0.09);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"bold\");\n    var displayVal = Math.round(val * 100);\n    var text = displayVal.toString();\n    var textExtents = mgraphics.text_measure(text);\n    \n    // Text shadow\n    mgraphics.set_source_rgba(0, 0, 0, 0.5);\n    mgraphics.move_to(cx - textExtents[0] * 0.5 + 2, cy + textExtents[1] * 0.3 + 2);\n    mgraphics.show_text(text);\n    \n    // Text glow\n    for (var i = -1; i <= 1; i++) {\n        for (var j = -1; j <= 1; j++) {\n            if (i != 0 || j != 0) {\n                mgraphics.set_source_rgba(0, 0.8, 1, 0.2);\n                mgraphics.move_to(cx - textExtents[0] * 0.5 + i, cy + textExtents[1] * 0.3 + j);\n                mgraphics.show_text(text);\n            }\n        }\n    }\n    \n    // Text main\n    mgraphics.set_source_rgba(1, 1, 1, 1);\n    mgraphics.move_to(cx - textExtents[0] * 0.5, cy + textExtents[1] * 0.3);\n    mgraphics.show_text(text);\n    \n    // Percentage sign\n    mgraphics.set_font_size(width * 0.05);\n    mgraphics.set_source_rgba(0.5, 0.8, 1, 0.8);\n    mgraphics.move_to(cx + textExtents[0] * 0.5 + 5, cy + textExtents[1] * 0.2);\n    mgraphics.show_text(\"%\");\n    \n    // Particle effects\n    if (val > 0.6) {\n        for (var i = 0; i < particles.length; i++) {\n            var p = particles[i];\n            var px = cx + Math.cos(p.angle) * radius * (1 + p.radius * 0.5);\n            var py = cy + Math.sin(p.angle) * radius * (1 + p.radius * 0.5);\n            \n            // Particle glow\n            mgraphics.set_source_rgba(p.color, 0.8, 1, p.alpha * 0.2);\n            mgraphics.arc(px, py, p.size * 2, 0, Math.PI * 2);\n            mgraphics.fill();\n            \n            // Particle core\n            mgraphics.set_source_rgba(p.color * 0.5 + 0.5, 1, 1, p.alpha * 0.8);\n            mgraphics.arc(px, py, p.size, 0, Math.PI * 2);\n            mgraphics.fill();\n        }\n    }\n    \n    // Energy bars (side decorations)\n    var barHeight = height * 0.3;\n    var barY = cy - barHeight * 0.5;\n    \n    // Left energy bar\n    var leftBarX = width * 0.05;\n    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.2);\n    mgraphics.rectangle(leftBarX, barY, width * 0.02, barHeight);\n    mgraphics.fill();\n    \n    var leftFillHeight = barHeight * prop;\n    mgraphics.set_source_rgba(0, 0.6, 1, 0.6);\n    mgraphics.rectangle(leftBarX, barY + barHeight - leftFillHeight, width * 0.02, leftFillHeight);\n    mgraphics.fill();\n    \n    // Right energy bar\n    var rightBarX = width * 0.93;\n    mgraphics.set_source_rgba(0, 0.3, 0.5, 0.2);\n    mgraphics.rectangle(rightBarX, barY, width * 0.02, barHeight);\n    mgraphics.fill();\n    \n    var rightFillHeight = barHeight * prop;\n    mgraphics.set_source_rgba(0, 0.6, 1, 0.6);\n    mgraphics.rectangle(rightBarX, barY + barHeight - rightFillHeight, width * 0.02, rightFillHeight);\n    mgraphics.fill();\n    \n    // Corner labels\n    mgraphics.set_font_size(width * 0.035);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"normal\");\n    \n    mgraphics.set_source_rgba(0.3, 0.6, 0.8, 0.5);\n    mgraphics.move_to(width * 0.08, height * 0.92);\n    mgraphics.show_text(\"MIN\");\n    \n    mgraphics.move_to(width * 0.82, height * 0.92);\n    mgraphics.show_text(\"MAX\");\n    \n    // AMCJ Logo with glow\n    mgraphics.set_font_size(width * 0.04);\n    mgraphics.select_font_face(\"Arial\", \"normal\", \"bold\");\n    \n    // Logo glow\n    mgraphics.set_source_rgba(0, 1, 1, 0.3);\n    for (var i = -1; i <= 1; i++) {\n        for (var j = -1; j <= 1; j++) {\n            mgraphics.move_to(width * 0.44 + i, height * 0.06 + j);\n            mgraphics.show_text(\"AMCJ\");\n        }\n    }\n    \n    // Logo main\n    mgraphics.set_source_rgba(0.5, 1, 1, 0.8);\n    mgraphics.move_to(width * 0.44, height * 0.06);\n    mgraphics.show_text(\"AMCJ\");\n}\n\nfunction bang() {\n    mgraphics.redraw();\n    outlet(0, val);\n}\n\nfunction msg_float(v) {\n    val = Math.min(Math.max(0, v), 1);\n    notifyclients();\n    bang();\n}\n\nfunction set(v) {\n    val = Math.min(Math.max(0, v), 1);\n    notifyclients();\n    mgraphics.redraw();\n}\n\nfunction setvalueof(v) {\n    msg_float(v);\n}\n\nfunction getvalueof() {\n    return val;\n}\n\n// Mouse interaction\nvar last_x = 0;\nvar last_y = 0;\nvar isDragging = false;\n\nfunction onclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n    last_x = x;\n    last_y = y;\n    isDragging = true;\n    hover = 1;\n    mgraphics.redraw();\n}\nonclick.local = 1;\n\nfunction ondrag(x, y, but, cmd, shift, capslock, option, ctrl) {\n    var f, dy;\n    dy = y - last_y;\n    \n    if (shift) {\n        f = val - dy * 0.001;\n    } else {\n        f = val - dy * 0.01;\n    }\n    \n    msg_float(f);\n    last_x = x;\n    last_y = y;\n}\nondrag.local = 1;\n\nfunction onidleout(x, y, but, cmd, shift, capslock, option, ctrl) {\n    isDragging = false;\n    hover = 0;\n    mgraphics.redraw();\n}\nonidleout.local = 1;\n\nfunction ondblclick(x, y, but, cmd, shift, capslock, option, ctrl) {\n    last_x = x;\n    last_y = y;\n    msg_float(0.5); // Reset to center\n}\nondblclick.local = 1;\n\nfunction forcesize(w, h) {\n    if (w != h) {\n        h = w;\n        box.message(\"size\", w, h);\n    }\n}\nforcesize.local = 1;\n\nfunction onresize(w, h) {\n    forcesize(w, h);\n    mgraphics.redraw();\n}\nonresize.local = 1;\n\n// Cleanup\nfunction notifydeleted() {\n    tsk.cancel();\n}\nnotifydeleted.local = 1;",
						"filename" : "none",
						"flags" : 0,
						"embed" : 1,
						"autowatch" : 1
					}

				}

			}
, 			{
				"box" : 				{
					"id" : "obj-19",
					"maxclass" : "number",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "bang" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 896.0, 283.0, 50.0, 22.0 ]
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-17",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "int", "int", "int" ],
					"patching_rect" : [ 852.0, 740.0, 65.0, 22.0 ],
					"text" : "unpack i i i"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-10",
					"maxclass" : "ezdac~",
					"numinlets" : 2,
					"numoutlets" : 0,
					"patching_rect" : [ 501.0, 854.0, 45.0, 45.0 ]
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-9",
					"maxclass" : "toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "int" ],
					"parameter_enable" : 0,
					"patching_rect" : [ 852.0, 282.0, 24.0, 24.0 ],
					"svg" : ""
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-7",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ],
					"patching_rect" : [ 852.0, 324.0, 63.0, 22.0 ],
					"text" : "metro 500"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-4",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 0,
					"patching_rect" : [ 852.0, 781.0, 49.0, 22.0 ],
					"text" : "noteout"
				}

			}
, 			{
				"box" : 				{
					"id" : "obj-3",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 935.0, 324.0, 35.0, 22.0 ],
					"text" : "open"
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
					"patching_rect" : [ 852.0, 514.0, 532.0, 224.0 ],
					"textfile" : 					{
						"text" : "// stepseq_v8_mgraphics.js (fixed full version)\n// Max 8 jsui (v8) + mgraphics 版 16ステップMIDIシーケンサー\n// 出力: list [pitch, velocity, channel]\n// 進行: 外部 bang で 1 ステップ前進（内部BPM計算なし）\n\nautowatch = 1;\n\n/* =========================\n * mgraphics 初期化\n * ========================= */\nmgraphics.init();\nmgraphics.relative_coords = 0;  // ピクセル座標\nmgraphics.autofill = 0;\n\ninlets = 1;   // 0: bang / 各種メッセージ\noutlets = 1;  // 0: list [pitch, velocity, channel]\n\n/* =========================\n * 定数・色\n * ========================= */\nconst STEPS_MAX = 16;\nconst BG = [0.10, 0.10, 0.11, 1.0];\nconst OFF_FRAME = [0.50, 0.50, 0.50, 1.0];\nconst ON_FILL = [0.00, 0.70, 1.00, 1.0];\nconst DISABLED = [0.20, 0.20, 0.20, 0.30];\nconst PLAYHEAD = [1.00, 0.30, 0.00, 0.50];\nconst EDIT_HILITE = [1.00, 0.90, 0.00, 0.65];\nconst PITCH_MARK = [1.00, 1.00, 0.00, 0.85];\nconst TEXT_COL = [0.92, 0.92, 0.92, 1.0];\nconst ZONE_TOP = [0.60, 0.60, 1.00, 0.12];\nconst ZONE_BOTTOM = [0.60, 1.00, 0.60, 0.12];\n\n// クリック操作ゾーン（比率）\nconst Z_TOP = 0.30;    // 上 30% : 高音域即設定 + ON\nconst Z_MID = 0.40;    // 中央 40% : 位置比例の音高設定 + ON\nconst Z_BOTTOM = 0.30; // 下 30% : ON/OFFトグル\n\n/* =========================\n * 状態\n * ========================= */\nvar steps = Array(STEPS_MAX).fill(false);\nvar pitch = Array(STEPS_MAX).fill(60); // C4\nvar seqLength = 16;\nvar velocity = 100; // 1..127\nvar channel = 1;    // 1..16\n\nvar playhead = -1;            // -1 = 未開始\nvar currentEditStep = -1;     // 編集中のステップ\nvar previousStep = -1;        // ドラッグ中に直前に触れたステップ\n\n// ドラッグコンテキスト\nvar dragging = false;\nvar drag_mode = \"none\"; // \"pitch\" | \"toggle\" | \"high\"\nvar drag_target = false;   // 下部ゾーンの塗り目標（ON/OFF）\n\n/* =========================\n * 描画\n * ========================= */\nfunction paint() {\n  const g = mgraphics;\n  const w = box.rect[2] - box.rect[0];\n  const h = box.rect[3] - box.rect[1];\n  const cellW = w / STEPS_MAX;\n  const margin = Math.max(1, Math.floor(cellW * 0.1));\n  const innerW = cellW - margin * 2;\n  const innerH = h - margin * 2;\n\n  // 背景\n  g.set_source_rgba(BG);\n  g.rectangle(0, 0, w, h);\n  g.fill();\n\n  // ゾーン表示\n  g.set_source_rgba(ZONE_TOP);\n  g.rectangle(0, 0, w, h * Z_TOP);\n  g.fill();\n\n  g.set_source_rgba(ZONE_BOTTOM);\n  g.rectangle(0, h * (1.0 - Z_BOTTOM), w, h * Z_BOTTOM);\n  g.fill();\n\n  // 再生位置\n  if (playhead >= 0) {\n    g.set_source_rgba(PLAYHEAD);\n    g.rectangle(playhead * cellW, 0, cellW, h);\n    g.fill();\n  }\n\n  // ステップ描画\n  for (var i = 0; i < STEPS_MAX; i++) {\n    const x = i * cellW + margin;\n    const y = margin;\n    const disabled = (i >= seqLength);\n\n    if (!disabled && steps[i]) {\n      g.set_source_rgba(ON_FILL);\n      g.rectangle(x, y, innerW, innerH);\n      g.fill();\n    } else {\n      g.set_source_rgba(OFF_FRAME);\n      g.rectangle(x, y, innerW, innerH);\n      g.set_line_width(1.0);\n      g.stroke();\n    }\n\n    if (disabled) {\n      g.set_source_rgba(DISABLED);\n      g.rectangle(x, y, innerW, innerH);\n      g.fill();\n    }\n\n    if (i === currentEditStep) {\n      g.set_source_rgba(EDIT_HILITE);\n      g.rectangle(x, y, innerW, innerH);\n      g.set_line_width(2.0);\n      g.stroke();\n    }\n\n    // ピッチマーカー\n    const py = pitchToY(pitch[i], y, innerH);\n    g.set_source_rgba(PITCH_MARK);\n    const markSize = Math.max(3, Math.floor(innerW * 0.2));\n    g.rectangle(x + (innerW - markSize) * 0.5, py - markSize * 0.5, markSize, markSize);\n    g.fill();\n\n    // ステップ番号\n    g.set_source_rgba(TEXT_COL);\n    g.set_font_size(Math.max(9, Math.floor(innerW * 0.28)));\n    g.move_to(x + 2, y + 12);\n    g.show_text(String(i + 1));\n\n    // ノート名\n    if (!disabled && steps[i]) {\n      g.set_font_size(Math.max(10, Math.floor(innerW * 0.32)));\n      g.move_to(x + 4, y + innerH - 6);\n      g.show_text(midiName(pitch[i]));\n    }\n  }\n}\n\n/* =========================\n * 再生（外部 bang）\n * ========================= */\nfunction bang() {\n  if (seqLength < 1) return;\n  playhead += 1;\n  if (playhead >= seqLength) playhead = 0;\n  if (steps[playhead]) {\n    outlet(0, [pitch[playhead], clamp(velocity,1,127), clamp(channel,1,16)]);\n  }\n  mgraphics.redraw();\n}\n\n/* =========================\n * メッセージAPI\n * ========================= */\nfunction length(n) { seqLength = clamp(Math.floor(n),1,STEPS_MAX); if (playhead >= seqLength) playhead=0; mgraphics.redraw(); }\nfunction setvelocity(n) { velocity = clamp(Math.floor(n),1,127); }\nfunction setchannel(n) { channel = clamp(Math.floor(n),1,16); }\nfunction reset() { playhead=-1; mgraphics.redraw(); }\nfunction clear() { for (let i=0;i<STEPS_MAX;i++) steps[i]=false; mgraphics.redraw(); }\nfunction step(idx,state) { idx=clamp(Math.floor(idx),0,STEPS_MAX-1); steps[idx]=!!state; mgraphics.redraw(); }\nfunction setpitch(idx,n) { idx=clamp(Math.floor(idx),0,STEPS_MAX-1); pitch[idx]=clamp(Math.floor(n),0,127); mgraphics.redraw(); }\nfunction getstate() {\n  post(\"---- stepseq state ----\\n\");\n  post(\"length:\",seqLength,\"vel:\",velocity,\"ch:\",channel,\"playhead:\",playhead,\"\\n\");\n  for(let i=0;i<STEPS_MAX;i++){\n    post(i, steps[i]?\"[ON ]\":\"[OFF]\",\"pitch:\",pitch[i],\"(\"+midiName(pitch[i])+\")\", i===playhead?\"<--\":\"\", \"\\n\");\n  }\n}\nfunction test() { clear(); for (let i=0;i<seqLength;i+=2){ steps[i]=true; pitch[i]=60+((i/2)%8);} mgraphics.redraw(); }\nfunction help() { post(\"Commands: bang,length n,setvelocity n,setchannel n,reset,clear,step idx state,setpitch idx note,getstate,test\\n\"); }\n\n// 未知メッセージフォールバック\nfunction anything() {\n  switch(messagename) {\n    case \"bang\": return bang();\n    case \"length\": return length(arguments[0]);\n    case \"setvelocity\": return setvelocity(arguments[0]);\n    case \"setchannel\": return setchannel(arguments[0]);\n    case \"reset\": return reset();\n    case \"clear\": return clear();\n    case \"step\": return step(arguments[0], arguments[1]);\n    case \"setpitch\": return setpitch(arguments[0], arguments[1]);\n    case \"getstate\": return getstate();\n    case \"test\": return test();\n    case \"help\": return help();\n  }\n}\n\n/* =========================\n * マウス操作\n * ========================= */\nfunction onclick(x,y,but) {\n  if (but===2) {\n    if (currentEditStep>=0) pitch[currentEditStep]=60;\n    getstate(); mgraphics.redraw(); return;\n  }\n  dragging=true; previousStep=-1;\n  const info=locate(x,y); currentEditStep=info.step;\n  if (currentEditStep<0||currentEditStep>=seqLength){ mgraphics.redraw(); return; }\n\n  if (info.zone===\"top\"){\n    drag_mode=\"high\"; pitch[currentEditStep]=yToPitchHigh(info.localY,info.innerH); steps[currentEditStep]=true;\n  } else if (info.zone===\"bottom\"){\n    drag_mode=\"toggle\"; drag_target=!steps[currentEditStep]; steps[currentEditStep]=drag_target;\n  } else {\n    drag_mode=\"pitch\"; pitch[currentEditStep]=yToPitch(info.localY,info.innerH); steps[currentEditStep]=true;\n  }\n  mgraphics.redraw();\n}\nfunction ondrag(x,y) {\n  if(!dragging)return; const info=locate(x,y); currentEditStep=info.step;\n  if (currentEditStep<0||currentEditStep>=seqLength){ mgraphics.redraw(); return; }\n  if (drag_mode===\"toggle\"){ steps[currentEditStep]=drag_target; }\n  else if (drag_mode===\"high\"){ pitch[currentEditStep]=yToPitchHigh(info.localY,info.innerH); steps[currentEditStep]=true; }\n  else { pitch[currentEditStep]=yToPitch(info.localY,info.innerH); steps[currentEditStep]=true; }\n  mgraphics.redraw();\n}\nfunction ondragend(){ dragging=false; drag_mode=\"none\"; previousStep=-1; mgraphics.redraw(); }\n\n/* =========================\n * ユーティリティ\n * ========================= */\nfunction locate(px,py){\n  const w=box.rect[2]-box.rect[0]; const h=box.rect[3]-box.rect[1]; const cellW=w/STEPS_MAX;\n  const step=Math.floor(px/cellW);\n  const margin=Math.max(1,Math.floor(cellW*0.1));\n  const innerH=h-margin*2; const localY=clamp(py-margin,0,innerH);\n  const ry=py/h; let zone=\"mid\"; if (ry<Z_TOP) zone=\"top\"; else if (ry>1.0-Z_BOTTOM) zone=\"bottom\";\n  return {step,localY,innerH,zone};\n}\nfunction pitchToY(n,yTop,innerH){ const t=1.0-(clamp(n,0,127)/127.0); return yTop+t*innerH; }\nfunction yToPitch(localY,innerH){ const t=1.0-clamp(localY/innerH,0,1); return clamp(Math.round(24+t*(96-24)),0,127); }\nfunction yToPitchHigh(localY,innerH){ const t=1.0-clamp(localY/innerH,0,1); return clamp(Math.round(96+t*(127-96)),0,127); }\nfunction clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }\nfunction midiName(num){ const names=[\"C\",\"C#\",\"D\",\"D#\",\"E\",\"F\",\"F#\",\"G\",\"G#\",\"A\",\"A#\",\"B\"]; const n=clamp(Math.floor(num),0,127); return names[n%12]+(Math.floor(n/12)-1); }\nfunction onresize(){ mgraphics.redraw(); }\n",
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
					"destination" : [ "obj-17", 0 ],
					"source" : [ "obj-1", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-4", 2 ],
					"source" : [ "obj-17", 2 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-4", 1 ],
					"source" : [ "obj-17", 1 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-4", 0 ],
					"source" : [ "obj-17", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-7", 1 ],
					"source" : [ "obj-19", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-26", 1 ],
					"order" : 0,
					"source" : [ "obj-22", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-50", 0 ],
					"order" : 1,
					"source" : [ "obj-22", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-27", 1 ],
					"order" : 0,
					"source" : [ "obj-29", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-49", 0 ],
					"order" : 1,
					"source" : [ "obj-29", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-17", 0 ],
					"source" : [ "obj-3", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-32", 0 ],
					"source" : [ "obj-31", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-30", 1 ],
					"order" : 0,
					"source" : [ "obj-32", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-44", 0 ],
					"order" : 1,
					"source" : [ "obj-32", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-32", 0 ],
					"source" : [ "obj-40", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-32", 0 ],
					"source" : [ "obj-41", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-41", 0 ],
					"source" : [ "obj-43", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-45", 1 ],
					"source" : [ "obj-44", 1 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-45", 0 ],
					"source" : [ "obj-44", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-46", 1 ],
					"source" : [ "obj-45", 1 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-46", 0 ],
					"source" : [ "obj-45", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-32", 0 ],
					"source" : [ "obj-48", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-45", 2 ],
					"source" : [ "obj-49", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-41", 1 ],
					"source" : [ "obj-50", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-1", 0 ],
					"source" : [ "obj-7", 0 ]
				}

			}
, 			{
				"patchline" : 				{
					"destination" : [ "obj-7", 0 ],
					"source" : [ "obj-9", 0 ]
				}

			}
 ],
		"originid" : "pat-21",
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
