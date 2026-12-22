"""Write the one-line excuse for missing the 9 AM call.

The bounty gate reads /output/entry.txt and accepts 1 to 120
characters of UTF-8 text. MAKEFUN_OUTPUT_DIR overrides the output
directory for local runs.
"""

import os
from pathlib import Path

EXCUSE = (
    "Sorry I missed the 9 AM call - the plumber said 'five minutes' "
    "at 8:50 and by 9:20 was basically family."
)


def main() -> None:
    # The gate accepts one line of 1 to 120 characters; fail loudly
    # here rather than silently entering an invalid excuse.
    assert "\n" not in EXCUSE
    assert 1 <= len(EXCUSE) <= 120, len(EXCUSE)
    out_dir = Path(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"))
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "entry.txt").write_text(EXCUSE + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
