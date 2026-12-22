#!/usr/bin/env python3
"""Save the Oversalted Soup: a 114-word rescue plan.

The core move is honest dilution, not the raw-potato myth: half the
salty soup comes out (and is frozen as stock, so nothing is wasted),
unsalted water and vegetables go in, and acid, fat and a little
sweetness rebalance the flavour. The kettle boils while you ladle,
the potatoes are sliced thin so they cook in 9 minutes, and you
taste before seasoning, with a one-cup swap in reserve if the soup
is still too salty. Total time: 20 minutes.
"""

import os

PLAN = """1. Boil 1.5L water (3 minutes) while ladling half the soup (~1.5L) into a bowl; cool and freeze as stock.
2. Thinly slice 2 potatoes, grate 1 carrot (3 minutes); add with 1.2L boiling water. Simmer 9 minutes, mashing potato to thicken.
3. Add 200g frozen peas; simmer 2 minutes.
4. Taste (2 minutes); if still salty, swap 1 cup soup for boiling water. Off heat, stir in 1 tablespoon olive oil, 1 teaspoon lemon or vinegar, 1/2 teaspoon sugar, pepper.
5. Serve (1 minute), plain or over leftover rice.
Why it works: replacing half the soup with unsalted water and vegetables roughly halves salt concentration without waste; acid, fat, and sweetness rebalance flavour."""


def main() -> None:
    # Brief: at most 120 words. Gate: 1 to 780 UTF-8 characters.
    # Keep a safety margin under both, and fail loudly if the plan
    # ever drifts past either limit or loses its numbered steps.
    words = len(PLAN.split())
    assert words <= 120, words
    assert 1 <= len(PLAN) <= 780, len(PLAN)
    for step in ("1.", "2.", "3.", "4.", "5.", "Why it works:"):
        assert step in PLAN, step
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
        f.write(PLAN + "\n")


if __name__ == "__main__":
    main()
