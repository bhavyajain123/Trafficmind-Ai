from app.junction.controller import AdaptiveController, MAX_GREEN, MIN_GREEN


def _run(c, seconds):
    for _ in range(int(seconds * 2)):
        c.tick(0.5)


def test_busy_road_gets_more_green_and_empty_road_is_skipped():
    c = AdaptiveController()
    c.update_counts("north", {"car": 2})
    c.update_counts("east", {"car": 30, "bus": 3})
    c.update_counts("south", {"motorcycle": 10})
    c.update_counts("west", {})
    _run(c, 120)
    greens = [d for d in c.decisions if d["kind"] == "green"]
    assert greens and all(d["approach"] != "west" for d in greens)
    east = [d["green"] for d in greens if d["approach"] == "east"]
    south = [d["green"] for d in greens if d["approach"] == "south"]
    assert east and south and max(east) > max(south)
    assert all(MIN_GREEN <= d["green"] <= MAX_GREEN for d in greens)


def test_adaptive_beats_fixed_timer():
    c = AdaptiveController()
    c.update_counts("north", {"car": 25})
    c.update_counts("east", {"car": 1})
    c.update_counts("south", {})
    c.update_counts("west", {"car": 4})
    _run(c, 300)
    m = c.snapshot()["metrics"]
    assert m["delay_adaptive"] < m["delay_fixed"]


def test_gap_out_cuts_green_when_road_empties():
    c = AdaptiveController()
    c.update_counts("north", {"car": 20})
    for n in ("east", "south", "west"):
        c.update_counts(n, {"car": 5})
    c.phase_left = c.planned_green = 40.0  # north on a long green
    _run(c, 12)
    c.update_counts("north", {})
    _run(c, 3)
    assert any(d["kind"] == "gap_out" for d in c.decisions)


def test_emergency_gets_green_quickly():
    c = AdaptiveController()
    for n in ("north", "east", "south", "west"):
        c.update_counts(n, {"car": 10})
    _run(c, 3)
    c.trigger_emergency("west", "ambulance")
    _run(c, 6)  # yellow 3s + all-red 2s
    assert c.current == "west" and c.phase == "green"
    assert c.planned_green == 25


def test_blocked_road_never_gets_green():
    c = AdaptiveController()
    for n in ("north", "east", "south", "west"):
        c.update_counts(n, {"car": 10})
    c.update_counts("east", {"car": 40})
    c.set_blocked("east", "accident")
    _run(c, 200)
    greens = [d for d in c.decisions if d["kind"] == "green"]
    assert greens and all(d["approach"] != "east" for d in greens)
