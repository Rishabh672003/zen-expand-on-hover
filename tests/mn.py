"""Tiny Marionette client for chrome-context testing of a headless Zen.
Usage: python3 mn.py <port> <script.js> [out_prefix]
Script lines starting with directives split it into JS steps:
  //@shot NAME   save a window screenshot to <prefix>-NAME.png
  //@move X Y    real pointer move (updates :hover) via WebDriver actions
  //@keys TEXT   real key presses to the focused element ("\n" presses Enter)
Each JS step runs as an async function body; its return value is printed.
"""
import base64, json, socket, sys

class M:
    def __init__(self, port):
        self.s = socket.create_connection(("127.0.0.1", port))
        self.id = 0
        self._recv()

    def _recv(self):
        buf = b""
        while b":" not in buf:
            buf += self.s.recv(1)
        n, rest = buf.split(b":", 1)
        n = int(n)
        while len(rest) < n:
            rest += self.s.recv(n - len(rest))
        return json.loads(rest)

    def cmd(self, name, params=None):
        self.id += 1
        data = json.dumps([0, self.id, name, params or {}]).encode()
        self.s.sendall(str(len(data)).encode() + b":" + data)
        r = self._recv()
        if r[2]:
            raise RuntimeError(f"{name}: {r[2]}")
        return r[3]

port, script = int(sys.argv[1]), open(sys.argv[2]).read()
prefix = sys.argv[3] if len(sys.argv) > 3 else "shot"
m = M(port)
m.cmd("WebDriver:NewSession", {"capabilities": {}})
m.cmd("Marionette:SetContext", {"value": "chrome"})

step, n, last = [], 0, None
def run():
    global step, n, last
    src = "\n".join(step)
    step = []
    if not src.strip():
        return
    n += 1
    r = m.cmd("WebDriver:ExecuteAsyncScript", {
        "script": "const done = arguments[arguments.length-1]; (async () => {" + src +
                  "\n})().then(v => done(v === undefined ? null : v), e => done('ERR ' + e + ' ' + e.stack));",
        "args": [], "scriptTimeout": 20000})
    last = r.get("value")
    print(f"[step {n}]", json.dumps(last))

def coords(arg):
    # "$" = use {"rx", "ry"} returned by the previous step (e.g. a tab's on-screen position)
    if arg.strip() == "$":
        return int(last["rx"]), int(last["ry"])
    x, y = map(int, arg.split())
    return x, y

for line in script.splitlines():
    if line.startswith("//@shot "):
        run()
        png = m.cmd("WebDriver:TakeScreenshot", {"full": False})["value"]
        open(f"{prefix}-{line[8:].strip()}.png", "wb").write(base64.b64decode(png))
        print("[shot]", line[8:].strip())
    elif line.startswith("//@move "):
        run()
        x, y = coords(line[8:])
        m.cmd("WebDriver:PerformActions", {"actions": [{"type": "pointer", "id": "mouse",
              "parameters": {"pointerType": "mouse"},
              "actions": [{"type": "pointerMove", "x": x, "y": y, "origin": "viewport", "duration": 0}]}]})
        print("[move]", x, y)
    elif line.startswith("//@down ") or line.startswith("//@up"):
        run()
        acts = []
        if line.startswith("//@down "):
            x, y = coords(line[8:])
            acts = [{"type": "pointerMove", "x": x, "y": y, "origin": "viewport", "duration": 0}, {"type": "pointerDown", "button": 0}]
        else:
            acts = [{"type": "pointerUp", "button": 0}]
        m.cmd("WebDriver:PerformActions", {"actions": [{"type": "pointer", "id": "mouse",
              "parameters": {"pointerType": "mouse"}, "actions": acts}]})
        print("[down]" if acts[-1]["type"] == "pointerDown" else "[up]")
    elif line.startswith("//@rclick "):
        run()
        x, y = coords(line[10:])
        m.cmd("WebDriver:PerformActions", {"actions": [{"type": "pointer", "id": "mouse",
              "parameters": {"pointerType": "mouse"},
              "actions": [{"type": "pointerMove", "x": x, "y": y, "origin": "viewport", "duration": 0},
                          {"type": "pointerDown", "button": 2}, {"type": "pointerUp", "button": 2}]}]})
        print("[rclick]", x, y)
    elif line.startswith("//@wheel "):
        # //@wheel X Y DY  real wheel scroll at X,Y (viewport of the current context)
        run()
        x, y, dy = map(int, line[9:].split())
        m.cmd("WebDriver:PerformActions", {"actions": [{"type": "wheel", "id": "wheel", "actions": [
              {"type": "scroll", "x": x, "y": y, "deltaX": 0, "deltaY": dy, "origin": "viewport", "duration": 0}]}]})
        print("[wheel]", x, y, dy)
    elif line.startswith("//@keys "):
        # //@keys TEXT  real key presses to the focused element; "\n" in TEXT presses Enter
        run()
        text = line[8:].rstrip("\n").replace("\\n", "")
        acts = [a for ch in text for a in ({"type": "keyDown", "value": ch}, {"type": "keyUp", "value": ch})]
        m.cmd("WebDriver:PerformActions", {"actions": [{"type": "key", "id": "kbd", "actions": acts}]})
        print("[keys]", line[8:].strip())
    elif line.strip() in ("//@content", "//@chrome"):
        # switch where the next steps run: the selected tab's page or the browser window
        run()
        m.cmd("Marionette:SetContext", {"value": line.strip()[3:]})
        print("[context]", line.strip()[3:])
    else:
        step.append(line)
run()
