#!/usr/bin/env python3
"""Write the entry text for the spreadsheet-formula bounty.

The formula (Excel 365) turns a raw transaction list - dates in column A,
amounts in column B - into a monthly totals report in one spill. It finds
every month present, sorts them, and sums each month with SUMIFS, so there
is no pivot table to refresh and nothing to drag down when new rows arrive.
"""

import os

ENTRY = """Monthly Totals From Raw Transactions (Excel 365)

Paste in D2 (dates A2:A1000, amounts B2:B1000):
=LET(d,A2:A1000,amt,B2:B1000,m,SORT(UNIQUE(EOMONTH(FILTER(d,d<>""),-1)+1)),HSTACK(TEXT(m,"yyyy-mm"),MAP(m,LAMBDA(x,SUMIFS(amt,d,">="&x,d,"<"&EDATE(x,1))))))

Input (A | B):
2026-01-03 | 120
2026-01-19 | -20
2026-02-02 | 75
2026-02-27 | 25
2026-03-01 | 40
Result:
2026-01 | 100
2026-02 | 100
2026-03 | 40

When to use: month-end, when a bank export has hundreds of dated rows and you'd otherwise build a pivot, group by month and refresh it after every paste - this rebuilds itself as rows arrive.

Checklist:
- #SPILL! - cells below/right of D2 aren't empty; clear them.
- #VALUE! - ranges differ in size; extend A and B together.
- Month missing/split - some dates are text; test ISNUMBER(A2), fix with DATEVALUE.
- Total too low - text amounts are ignored by SUMIFS; convert to numbers.
- #CALC! - column A all blank; FILTER found no dates.
- Semicolon locale? Swap commas outside quotes for ; .
"""


def main() -> None:
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as fh:
        fh.write(ENTRY)


if __name__ == "__main__":
    main()
