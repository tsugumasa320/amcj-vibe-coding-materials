autowatch = 1;

var max_touches = 11;
var touches = new Array(max_touches);

// set multitouch to enable multitouch event handling (windows only)
multitouch = 1;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;


// New PointerEvent Handler methods
// these adhere as close as possible to the standard PointerEvent structure:
// https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
// Multi-touch and tablet events are currently only supported on Windows. 
//
// we do have a handful of extensions to this standard for convenience working in Max
//
// eventType: 
// commandKey: command key on Mac, ctrl key on Win
// contextModifier: right click or control click on Mac, with right click on Win
// capsLock: 
// tipInverted: Pen tip inverted--i.e. eraser pointed at tablet (coming in future)
//
// Currently unsupported:
// width: contact area width
// height: contact area height
// tangentialPressure: 

let kButton = {
	left : 1, // also touch contact, or pen contact
	right : 2,
	middle : 4, // also pen barrel
	x1 : 8, // aka "back"
	x2 : 16, // aka "forward"
	eraser : 32
	};


function onpointerenter(pointerevent)
{
	postevent(pointerevent);
}

function onpointerleave(pointerevent)
{
	postevent(pointerevent);
}

function onpointermove(pointerevent)
{
	settouch(pointerevent, pointerevent.buttons != 0);
	postevent(pointerevent);
}

function onpointerup(pointerevent)
{
	settouch(pointerevent, false);
	postevent(pointerevent);
}

function onpointerdown(pointerevent)
{
	settouch(pointerevent, true);
	postevent(pointerevent);
}

function postevent(pointerevent)
{
	// post(pointerevent.eventType+": x="+pointerevent.clientX+" y="+pointerevent.clientY+" down="+pointerevent.buttons+" type="+pointerevent.pointerType+" index="+pointerevent.pointerId+
	//	"\n pressure="+pointerevent.pressure+" rotation="+pointerevent.twist+" tiltx="+pointerevent.tiltX+" tilty="+pointerevent.tiltY+"\n");

	outlet(0, pointerevent.eventType, pointerevent.pointerType, pointerevent.pointerId, pointerevent.clientX, pointerevent.clientY, pointerevent.buttons, pointerevent.pressure, pointerevent.twist, pointerevent.tiltX, pointerevent.tiltY);
}

function settouch(pointerevent, down)
{
	var index = pointerevent.pointerId;
		
	if (!touches[index]) {
		touches[index] = new Object();
	}
	var t = touches[index];
	t.type = pointerevent.pointerType;
	t.x = pointerevent.clientX;
	t.y = pointerevent.clientY;
	t.down = down;
	t.pressure = pointerevent.pressure;
	t.tiltx = pointerevent.tiltX;
	t.tilty = pointerevent.tiltY;
	
	mgraphics.redraw();
}

function paint()
{
	for (var i=0; i<max_touches; i++) {
		var t = touches[i];
		if (t && t.down) {
			
			if (t.type=="mouse") {
				var size = 20;
				mgraphics.set_source_rgba(0.05,0.77,0.86,0.5);
				mgraphics.rectangle(t.x-(size/2), t.y-(size/2), size, size);
				mgraphics.fill();
			} else if (t.type=="touch") {
				var size = 30;
				mgraphics.set_source_rgba(0.86,0.77,0.05,0.5);
				mgraphics.ellipse(t.x-(size/2), t.y-(size/2), size, size);
				mgraphics.fill();		
			} else if (t.type=="pen") {
				var size = 20;
				mgraphics.set_source_rgba(0.77,0.05,0.86,0.5);
				mgraphics.ellipse(t.x-(size/2), t.y-(size/2), size, size);
				mgraphics.fill();			
			}
		}
	}
}


/*

// legacy mouse handlers now receive an additional pointerevent struct, 
// which can be used for ease of integration into existing code
// they will not be called if pointer event handlers are defined

function onclick(x,y,down,cmd,shift,caps,opt,ctrl,pointerevent)
{
	post("onclick: x="+x+" y="+y+" down="+down+" type="+pointerevent.pointerType+" index="+pointerevent.pointerId+
		"\n pressure="+pointerevent.pressure+" orientation=TBD"+" rotation="+pointerevent.twist+" tiltx="+pointerevent.tiltX+" tilty="+pointerevent.tiltY+"\n");
}
onclick.local = 1; //private

function ondrag(x,y,down,cmd,shift,caps,opt,ctrl,pointerevent)
{

	post("ondrag: x="+x+" y="+y+" down="+down+" type="+pointerevent.pointerType+" index="+pointerevent.pointerId+
		"\n pressure="+pointerevent.pressure+" orientation=TBD"+" rotation="+pointerevent.twist+" tiltx="+pointerevent.tiltX+" tilty="+pointerevent.tiltY+"\n");

}
ondrag.local = 1; //private
*/
