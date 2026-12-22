#!/usr/bin/env python3
"""One number, one reason: a Bitcoin price call for Friday, Dec 18, 2026.

Written Dec 15, 2026, with BTC near $45,290 after a 3.6% down day
(intraday low $43,655, down about 29% on the month).

The reasoning in one breath: spot Bitcoin ETFs took in $571M last week,
their first weekly inflow in seven weeks after $7.8B of outflows, but the
bid flipped straight back after the Fed's Dec 9 rate hike - $238M left
Thursday and Friday, then another $289M on Monday Dec 14, three straight
outflow sessions totalling $527M. That selling meets thin year-end,
quad-witching liquidity on Friday Dec 18 while perp accounts are still
about 71% long and funding sits near zero, so there is no crowded short
to squeeze and plenty of long inventory left to flush. The call sits just
above the Dec 5 closing low of $43,776: a retest of that low, not a
breakdown through it.
"""

import os
import re

LINE = (
    "BTC $43,940 Friday, Dec 18: $527M of spot-ETF outflows in three "
    "sessions since the Fed's Dec 9 hike meet thin quad-witching "
    "liquidity, longs still 71%."
)


def main() -> None:
    # Gate: UTF-8 text of 1 to 160 characters. Judge: one exact dollar
    # figure and a dated Friday, so fail loudly if either ever drifts.
    assert 1 <= len(LINE) <= 160, len(LINE)
    assert re.search(r"\$\d{2},\d{3}\b", LINE), LINE
    assert "Friday, Dec 18" in LINE, LINE
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
        f.write(LINE + "\n")


if __name__ == "__main__":
    main()
