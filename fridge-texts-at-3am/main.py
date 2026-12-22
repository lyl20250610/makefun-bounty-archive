#!/usr/bin/env python3
"""The Fridge Texts at 3AM: one line, written Dec 16, 2026.

Two rounds of read-only review (Antigravity CLI) killed the first
drafts: secret 3am cheese with a "keep your secrets cold" pun was too
cute and over-explained, kale/spinach "healthy era" and mystery
Tupperware were beaten-to-death fridge jokes with no 3am in them, and
the wistful "stand in my light a little longer / I get it. Stay." was
fresh and needy but more poignant than funny.

The survivors were the diagnosis ("you're not hungry, you're avoiding
tomorrow", pudding on the second shelf, "coward") and the neediness
("just say you missed me"). The final line merges them in this
session: a dry diagnosis, exact shelf geography, then the appliance
admitting it missed you too -- undercut immediately by "coward" so it
stays a laugh instead of a greeting card.
"""

import os

LINE = (
    "3am. You're not hungry, you're avoiding tomorrow. Pudding's on "
    "the second shelf. I missed you too, coward."
)


def main() -> None:
    # Gate: UTF-8 text of 1 to 160 characters, one line, not blank.
    assert 1 <= len(LINE) <= 160, len(LINE)
    assert "\n" not in LINE
    assert LINE.strip()
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
        f.write(LINE + "\n")


if __name__ == "__main__":
    main()
