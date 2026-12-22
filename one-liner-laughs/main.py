"""Write the entry's single funny one-liner to entry.txt."""

import os

LINE = (
    "Adulthood is buying spinach like a new person "
    "and throwing it away like the old one."
)


def main() -> None:
    output_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(output_dir, exist_ok=True)
    with open(os.path.join(output_dir, "entry.txt"), "w", encoding="utf-8") as f:
        f.write(LINE + "\n")


if __name__ == "__main__":
    main()
