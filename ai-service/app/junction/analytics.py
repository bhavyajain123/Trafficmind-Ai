"""Incident detection (jam / blockage) and short-term traffic forecasting."""

from __future__ import annotations

import time

from app.junction.controller import APPROACHES

JAM_SAMPLES = 30          # 30 samples x 2s = 60s of high density
CLEAR_SAMPLES = 8
BLOCK_GREEN_SECONDS = 20  # green for this long but queue not reducing
BLOCK_MIN_COUNT = 8


class IncidentMonitor:
    def __init__(self, engine):
        self.engine = engine
        self.items: list[dict] = []
        self._id = 0
        self.high_streak = {n: 0 for n in APPROACHES}
        self.low_streak = {n: 0 for n in APPROACHES}
        self.green_start: dict[str, tuple[float, int]] = {}

    # ------------------------------------------------------------------
    def open(self) -> list[dict]:
        return [i for i in self.items if i["status"] == "open"]

    def all(self) -> list[dict]:
        return list(self.items)

    def _find_open(self, approach: str, kind: str):
        return next(
            (i for i in self.items if i["status"] == "open"
             and i["approach"] == approach and i["type"] == kind),
            None,
        )

    def add(self, approach: str, kind: str, message: str, severity: str,
            auto: bool = True) -> dict:
        self._id += 1
        inc = {
            "id": self._id,
            "approach": approach,
            "type": kind,
            "severity": severity,
            "message": message,
            "status": "open",
            "auto": auto,
            "opened_at": time.strftime("%H:%M:%S"),
            "opened_ts": time.time(),
            "resolved_at": None,
        }
        self.items.insert(0, inc)
        del self.items[100:]
        self.engine.add_event("incident", approach, message, severity, incident_id=inc["id"])
        return inc

    def resolve(self, inc_id: int, note: str = "resolved") -> dict | None:
        for i in self.items:
            if i["id"] == inc_id and i["status"] == "open":
                i["status"] = "resolved"
                i["resolved_at"] = time.strftime("%H:%M:%S")
                self.engine.add_event(
                    "incident", i["approach"],
                    f"{i['type'].title()} on {i['approach'].title()} {note}", "info",
                    incident_id=i["id"],
                )
                return i
        return None

    def resolve_road(self, approach: str):
        for i in self.open():
            if i["approach"] == approach and i["type"] in ("accident", "breakdown", "closure"):
                self.resolve(i["id"], "cleared")

    # ------------------------------------------------------------------
    def check(self, snap: dict):
        now = time.time()
        for n in APPROACHES:
            a = snap["approaches"][n]

            # --- congestion / jam ---
            if a["density"] in ("high", "severe"):
                self.high_streak[n] += 1
                self.low_streak[n] = 0
            else:
                self.low_streak[n] += 1
                self.high_streak[n] = 0
            jam = self._find_open(n, "jam")
            if not jam and self.high_streak[n] >= JAM_SAMPLES:
                self.add(n, "jam",
                         f"Traffic jam on {n.title()}: {a['count']} vehicles for over 60s",
                         "medium")
            elif jam and self.low_streak[n] >= CLEAR_SAMPLES:
                self.resolve(jam["id"], "cleared (density normal)")

            # --- blockage: green but queue not reducing ---
            is_green = snap["current"] == n and snap["phase"] == "green"
            if is_green:
                start = self.green_start.setdefault(n, (now, a["count"]))
                elapsed = now - start[0]
                block = self._find_open(n, "blockage")
                if (
                    not block
                    and elapsed >= BLOCK_GREEN_SECONDS
                    and a["count"] >= BLOCK_MIN_COUNT
                    and a["count"] >= start[1]
                ):
                    self.add(
                        n, "blockage",
                        f"Possible accident/breakdown on {n.title()}: green for "
                        f"{int(elapsed)}s but queue not moving ({start[1]} -> {a['count']})",
                        "high",
                    )
            else:
                self.green_start.pop(n, None)
            block = self._find_open(n, "blockage")
            if block and a["count"] < BLOCK_MIN_COUNT * 0.6:
                self.resolve(block["id"], "cleared (traffic moving)")


# ----------------------------------------------------------------------
def forecast(history: list[dict], horizon_min: int = 15) -> dict:
    """Trend-based short-term forecast per road (linear fit on last ~3 min)."""
    out: dict = {"horizon_min": horizon_min, "roads": {}, "series": []}
    if len(history) < 5:
        return out
    window = history[-90:]
    sample_sec = 2.0
    for n in APPROACHES:
        ys = [h[n] for h in window]
        k = len(ys)
        xs = list(range(k))
        mx, my = sum(xs) / k, sum(ys) / k
        var = sum((x - mx) ** 2 for x in xs) or 1
        slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / var
        slope_per_min = slope * (60 / sample_sec)
        level = sum(ys[-10:]) / min(10, k)
        cap = max(ys) * 1.6 + 5
        # dampen the trend: traffic mean-reverts
        pred = lambda m: round(min(cap, max(0.0, level + slope_per_min * m * 0.5)), 1)
        f5, f10, f15 = pred(5), pred(10), pred(15)
        trend = "rising" if f15 > level * 1.15 + 0.5 else "falling" if f15 < level * 0.85 - 0.5 else "steady"
        out["roads"][n] = {
            "now": round(level, 1),
            "in_5": f5,
            "in_10": f10,
            "in_15": f15,
            "trend": trend,
            "slope_per_min": round(slope_per_min, 2),
        }
    for m in range(0, horizon_min + 1):
        row = {"minute": m}
        for n in APPROACHES:
            r = out["roads"][n]
            row[n] = round(min(r["now"] * 1.6 + 5, max(0.0, r["now"] + r["slope_per_min"] * m * 0.5)), 1)
        out["series"].append(row)
    busiest = max(APPROACHES, key=lambda n: out["roads"][n]["in_15"])
    out["advice"] = (
        f"{busiest.title()} expected busiest in 15 min "
        f"(~{out['roads'][busiest]['in_15']} vehicles): pre-allocate longer green."
    )
    return out
