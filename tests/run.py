"""Regression suite: runs each tests/regress/*.js in its own fresh headless Zen and reports PASS/FAIL.

  python3 tests/run.py                  # all tests, throwaway profile
  python3 tests/run.py edges media      # only these (file names without .js)
  python3 tests/run.py --real           # on a copy of your real Zen profile (your tabs, folders, theme)
  python3 tests/run.py --regress DIR    # run the tests in DIR, e.g. ../zen-tab-tree/tests
  python3 tests/run.py --mod DIR        # test another copy of the mod, e.g. an old commit:
      git worktree add /tmp/eoh-old HEAD~1 && python3 tests/run.py --mod /tmp/eoh-old

Screenshots of every test's final state (and the run log) go to --out (default /tmp/eoh-tests).
A test fails if any T.check() in it is false or a step throws. Exit code = number of failed tests.
"""
import argparse, glob, json, os, shutil, signal, socket, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
ZEN = os.environ.get("ZEN_BIN", "/opt/zen-browser-bin/zen-bin")
REAL = os.path.expanduser(os.environ.get("ZEN_PROFILE", "~/.config/zen/s8nydpwk.Default (release)"))
PORT = 28570
PREFS = """user_pref("marionette.port", %d);
user_pref("zen.welcome-screen.seen", true);
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("zen.view.show-newtab-button-top", false);
""" % PORT

ap = argparse.ArgumentParser()
ap.add_argument("tests", nargs="*")
ap.add_argument("--real", action="store_true")
ap.add_argument("--mod", default=os.path.dirname(HERE))
ap.add_argument("--out", default="/tmp/eoh-tests")
# The folder of the test files, e.g. the tests of zen-tab-tree. _lib.js always comes from this folder.
ap.add_argument("--regress", default=os.path.join(HERE, "regress"))
a = ap.parse_args()
mod = os.path.abspath(a.mod) + "/"
os.makedirs(a.out, exist_ok=True)
lib = open(os.path.join(HERE, "regress/_lib.js")).read().replace("__MOD__", mod)
names = a.tests or sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(a.regress, "[!_]*.js")))


def make_profile(tmp):
    p = os.path.join(tmp, "profile")
    if a.real:
        # Same exclusions as a backup would use: caches, page storage and the running instance's locks.
        subprocess.run(["rsync", "-a", "--exclude=cache2", "--exclude=storage", "--exclude=lock",
                        "--exclude=.parentlock", REAL + "/", p + "/"], check=True)
        sine = os.path.join(p, "chrome/sine-mods/zen-expand-on-hover")
        if os.path.isdir(sine):
            for f in ("chrome.css", "expand-on-hover.uc.js"):
                shutil.copy(mod + f, sine)
    else:
        os.makedirs(p)
    with open(os.path.join(p, "user.js"), "a") as f:
        f.write("\n" + PREFS)
    return p


def wait_port(proc, secs=40):
    end = time.time() + secs
    while time.time() < end:
        if proc.poll() is not None:
            return False
        try:
            socket.create_connection(("127.0.0.1", PORT), 1).close()
            return True
        except OSError:
            time.sleep(0.3)
    return False


def run_test(name):
    src = open(os.path.join(a.regress, name + ".js")).read()
    final = 'return Services.wm.getMostRecentWindow("navigator:browser").T.results;'
    with tempfile.TemporaryDirectory(prefix="eoh-") as tmp:
        script = os.path.join(tmp, "t.js")
        open(script, "w").write(lib + "\n" + src + "\n//@shot final\n" + final + "\n")
        prof = make_profile(tmp)
        env = dict(os.environ, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS="1")
        zen = subprocess.Popen([ZEN, "--headless", "--marionette", "--no-remote", "--profile", prof,
                                "-width", "1536", "-height", "864"], env=env, start_new_session=True,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            if not wait_port(zen):
                return {"zen started": "FAIL (no Marionette port)"}, ""
            time.sleep(2)  # let the first window finish loading
            r = subprocess.run([sys.executable, os.path.join(HERE, "mn.py"), str(PORT), script,
                                os.path.join(a.out, name)], capture_output=True, text=True, timeout=300)
            log = r.stdout + r.stderr
        finally:
            os.killpg(zen.pid, signal.SIGTERM)
            try:
                zen.wait(10)
            except subprocess.TimeoutExpired:
                os.killpg(zen.pid, signal.SIGKILL)
    open(os.path.join(a.out, name + ".log"), "w").write(log)
    steps = [l for l in log.splitlines() if l.startswith("[step ")]
    res = {}
    for l in steps[:-1]:
        if '"ERR ' in l:
            res["step " + l.split("]")[0][6:]] = "FAIL " + l.split("] ", 1)[1][:300]
    try:
        last = json.loads(steps[-1].split("] ", 1)[1])
        res.update(last if isinstance(last, dict) else {"results": "FAIL " + str(last)[:300]})
    except (IndexError, ValueError):
        res["runner"] = "FAIL no results; see " + os.path.join(a.out, name + ".log")
    if not res:
        res["checks"] = "FAIL test recorded no checks"
    return res, log


failed = 0
for n in names:
    t0 = time.time()
    res, _ = run_test(n)
    bad = [k for k, v in res.items() if not str(v).startswith("PASS")]
    failed += bool(bad)
    print(f"{'FAIL' if bad else 'PASS'}  {n}  ({time.time() - t0:.0f}s)")
    for k, v in res.items():
        print(f"      {k}: {v}")
print(f"\n{len(names) - failed}/{len(names)} passed. Screenshots and logs: {a.out}")
sys.exit(failed)
