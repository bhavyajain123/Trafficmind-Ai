"""Density-based adaptive signal controller for a 4-road junction.

Pure logic, no OpenCV / YOLO, so it can be unit-tested on its own.

Problem it solves (fixed-time signals):
  * every road gets the same fixed green (e.g. 30-60 s),
  * an empty road keeps getting green,
  * a road with 100 waiting vehicles still waits its turn.

Adaptive rules used here:
  1. Green time is proportional to the road's traffic load (PCU),
     clamped between MIN_GREEN and MAX_GREEN.
  2. Next green goes to the road with the highest priority score
     = load + waiting-time bonus (so no road starves).
  3. Empty roads are skipped entirely.
  4. Gap-out: if the green road empties after MIN_GREEN, green ends early.
"""

from __future__ import annotations

from dataclasses import dataclass, field

APPROACHES = ["north", "east", "south", "west"]

# Passenger Car Units (approx. Indian IRC values)
PCU = {
    "car": 1.0,
    "motorcycle": 0.5,
    "bicycle": 0.5,
    "auto": 0.8,
    "bus": 3.0,
    "truck": 3.0,
}

MIN_GREEN = 10
MAX_GREEN = 60
SECONDS_PER_PCU = 2.0
BASE_GREEN = 6
YELLOW = 3
ALL_RED = 2
EMPTY_PCU = 1.5          # below this the road is considered empty
WAIT_WEIGHT = 0.35       # priority bonus per second of waiting
MAX_WAIT = 120           # a non-empty road is never kept red longer than this
FIXED_GREEN = 30         # baseline fixed-time controller
EMERGENCY_GREEN = 25     # green held for an emergency vehicle


def pcu_of(vehicle_types: dict[str, int]) -> float:
    return round(sum(PCU.get(t, 1.0) * n for t, n in vehicle_types.items()), 1)


@dataclass
class ApproachState:
    name: str
    count: int = 0
    pcu: float = 0.0
    vehicle_types: dict[str, int] = field(default_factory=dict)
    wait: float = 0.0          # seconds since this road last had green
    fixed_wait: float = 0.0
    blocked: str | None = None  # incident / closure reason: road gets no green

    @property
    def density(self) -> str:
        if self.pcu < EMPTY_PCU:
            return "empty"
        if self.pcu < 8:
            return "low"
        if self.pcu < 18:
            return "medium"
        if self.pcu < 30:
            return "high"
        return "severe"


class AdaptiveController:
    def __init__(self, mode: str = "adaptive"):
        self.mode = mode
        self.approaches = {n: ApproachState(n) for n in APPROACHES}
        self.current = "north"
        self.phase = "green"            # green | yellow | all_red
        self.phase_left = float(MIN_GREEN)
        self.planned_green = float(MIN_GREEN)
        self.green_elapsed = 0.0
        self.cycle_index = 0
        self.decisions: list[dict] = []
        self.time = 0.0

        # Metrics: vehicle-seconds of waiting (PCU x seconds on red)
        self.delay_adaptive = 0.0
        self.delay_fixed = 0.0
        self.served_adaptive = 0.0
        self.green_given = {n: 0.0 for n in APPROACHES}

        # Shadow fixed-time controller that sees the same traffic
        self.fixed_current = 0
        self.fixed_left = float(FIXED_GREEN)

        # Emergency vehicle priority (green corridor)
        self.emergency_pending: str | None = None
        self.emergency_active: str | None = None
        self.emergency_count = 0
        self._log("start", "north", MIN_GREEN, "System start: North gets the first green")

    # ------------------------------------------------------------------
    def update_counts(self, name: str, vehicle_types: dict[str, int]):
        a = self.approaches[name]
        a.vehicle_types = dict(vehicle_types)
        a.count = sum(vehicle_types.values())
        a.pcu = pcu_of(vehicle_types)

    def set_mode(self, mode: str):
        if mode in ("adaptive", "fixed") and mode != self.mode:
            self.mode = mode
            self._log("mode", self.current, 0, f"Mode changed to {mode.upper()}")

    # ------------------------------------------------------------------
    def trigger_emergency(self, name: str, source: str = "manual") -> str:
        """Give `name` green as fast as safely possible (yellow -> all-red -> green)."""
        self.emergency_count += 1
        label = name.title()
        if self.current == name and self.phase == "green":
            self.emergency_active = name
            self.phase_left = max(self.phase_left, float(EMERGENCY_GREEN))
            self.planned_green = self.green_elapsed + self.phase_left
            msg = f"EMERGENCY ({source}) on {label}: already green, extended to {int(self.phase_left)}s"
        else:
            self.emergency_pending = name
            if self.phase == "green":
                self.phase, self.phase_left = "yellow", float(YELLOW)
            msg = f"EMERGENCY ({source}) on {label}: cutting current green, {label} next"
        self._log("emergency", name, EMERGENCY_GREEN, msg)
        return msg

    def set_blocked(self, name: str, reason: str | None):
        a = self.approaches[name]
        a.blocked = reason
        if reason:
            self._log("blocked", name, 0, f"{name.title()} blocked ({reason}): no green until cleared")
            if self.current == name and self.phase == "green" and not self.emergency_active:
                self.phase, self.phase_left = "yellow", float(YELLOW)
        else:
            self._log("unblocked", name, 0, f"{name.title()} cleared, back in signal cycle")

    def green_for(self, a: ApproachState) -> float:
        if self.emergency_pending == a.name or self.emergency_active == a.name:
            return float(EMERGENCY_GREEN)
        if self.mode == "fixed":
            return float(FIXED_GREEN)
        g = BASE_GREEN + a.pcu * SECONDS_PER_PCU
        return float(max(MIN_GREEN, min(MAX_GREEN, round(g))))

    def priority(self, a: ApproachState) -> float:
        if a.blocked:
            return -2.0
        if a.pcu < EMPTY_PCU and a.wait < MAX_WAIT:
            return -1.0
        bonus = 1000.0 if a.wait >= MAX_WAIT and a.pcu >= EMPTY_PCU else 0.0
        return a.pcu + a.wait * WAIT_WEIGHT + bonus

    def choose_next(self) -> tuple[str, str]:
        if self.emergency_pending:
            name = self.emergency_pending
            return name, f"EMERGENCY vehicle priority: {name.title()} gets {EMERGENCY_GREEN}s green"
        if self.mode == "fixed":
            nxt = APPROACHES[(APPROACHES.index(self.current) + 1) % 4]
            for _ in range(4):
                if not self.approaches[nxt].blocked:
                    break
                nxt = APPROACHES[(APPROACHES.index(nxt) + 1) % 4]
            return nxt, f"Fixed rotation: {nxt.title()} gets its turn ({FIXED_GREEN}s)"

        candidates = [a for a in self.approaches.values() if a.name != self.current]
        best = max(candidates, key=self.priority)
        skipped = [a.name.title() for a in candidates if a.pcu < EMPTY_PCU]

        if self.priority(best) < 0 and self.approaches[self.current].blocked:
            free = [a for a in candidates if not a.blocked]
            if free:
                best = max(free, key=lambda a: a.pcu)
                return best.name, f"{best.name.title()} served (others empty/blocked)"
        if self.priority(best) < 0:
            # every other road empty: keep serving the current one
            cur = self.approaches[self.current]
            return self.current, (
                f"Other roads empty, {cur.name.title()} keeps green"
            )

        reason = (
            f"{best.name.title()}: {best.count} vehicles "
            f"(PCU {best.pcu}, {best.density}), waited {int(best.wait)}s"
        )
        if best.wait >= MAX_WAIT:
            reason += " (max-wait fairness rule)"
        if skipped:
            reason += f"; skipped empty: {', '.join(skipped)}"
        return best.name, reason

    # ------------------------------------------------------------------
    def tick(self, dt: float):
        self.time += dt

        for a in self.approaches.values():
            if not (a.name == self.current and self.phase == "green"):
                a.wait += dt
                self.delay_adaptive += a.pcu * dt
            else:
                a.wait = 0.0
                self.served_adaptive += min(a.pcu, 0.5 * dt)  # rough discharge
                self.green_given[a.name] += dt

        self._tick_fixed(dt)

        self.phase_left -= dt
        if self.phase == "green":
            self.green_elapsed += dt
            cur = self.approaches[self.current]
            # Gap-out: road emptied, cut green short
            if (
                self.mode == "adaptive"
                and not self.emergency_active
                and self.green_elapsed >= MIN_GREEN
                and cur.pcu < EMPTY_PCU
                and self.phase_left > 1
            ):
                self._log(
                    "gap_out", self.current, int(self.green_elapsed),
                    f"{cur.name.title()} is empty now: green cut short after "
                    f"{int(self.green_elapsed)}s (planned {int(self.planned_green)}s)",
                )
                self.phase_left = 0

        if self.phase_left > 0:
            return

        if self.phase == "green":
            self.phase, self.phase_left = "yellow", float(YELLOW)
            self.emergency_active = None
        elif self.phase == "yellow":
            self.phase, self.phase_left = "all_red", float(ALL_RED)
        else:
            nxt, reason = self.choose_next()
            g = self.green_for(self.approaches[nxt])
            self.emergency_active = self.emergency_pending
            self.emergency_pending = None
            self.current = nxt
            self.phase, self.phase_left = "green", g
            self.planned_green, self.green_elapsed = g, 0.0
            self.cycle_index += 1
            self._log("green", nxt, int(g), reason)

    def _tick_fixed(self, dt: float):
        green_name = APPROACHES[self.fixed_current]
        for a in self.approaches.values():
            if a.name != green_name:
                a.fixed_wait += dt
                self.delay_fixed += a.pcu * dt
            else:
                a.fixed_wait = 0.0
        self.fixed_left -= dt
        if self.fixed_left <= 0:
            self.fixed_current = (self.fixed_current + 1) % 4
            self.fixed_left = float(FIXED_GREEN + YELLOW + ALL_RED)

    # ------------------------------------------------------------------
    def _log(self, kind: str, approach: str, green: int, message: str):
        self.decisions.insert(
            0,
            {
                "t": round(self.time, 1),
                "kind": kind,
                "approach": approach,
                "green": green,
                "message": message,
            },
        )
        del self.decisions[30:]

    def snapshot(self) -> dict:
        saved = 0.0
        if self.delay_fixed > 0:
            saved = (self.delay_fixed - self.delay_adaptive) / self.delay_fixed * 100
        return {
            "mode": self.mode,
            "time": round(self.time, 1),
            "current": self.current,
            "phase": self.phase,
            "phase_left": max(0, round(self.phase_left, 1)),
            "planned_green": self.planned_green,
            "cycle": self.cycle_index,
            "emergency": {
                "active": self.emergency_active,
                "pending": self.emergency_pending,
                "total": self.emergency_count,
            },
            "approaches": {
                n: {
                    "count": a.count,
                    "pcu": a.pcu,
                    "density": a.density,
                    "vehicle_types": a.vehicle_types,
                    "wait": int(a.wait),
                    "signal": (
                        self.phase if n == self.current else "red"
                    ),
                    "suggested_green": self.green_for(a),
                    "green_share": round(self.green_given[n], 1),
                    "blocked": a.blocked,
                }
                for n, a in self.approaches.items()
            },
            "metrics": {
                "delay_adaptive": round(self.delay_adaptive),
                "delay_fixed": round(self.delay_fixed),
                "delay_saved_percent": round(saved, 1),
                "fixed_green": FIXED_GREEN,
                "min_green": MIN_GREEN,
                "max_green": MAX_GREEN,
            },
            "decisions": self.decisions[:15],
        }
