# Monthly Totals From Raw Transactions

[![make.fun bounty](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)
[![rank](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684/lyl20250610/monthly-totals-formula/rank.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)
[![reward](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684/lyl20250610/monthly-totals-formula/reward.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)

One Excel 365 formula that turns a raw transaction list (dates in column A,
amounts in column B) into a monthly totals report. It finds every month
present in the data, sorts them, and sums each month with `SUMIFS`, so the
report rebuilds itself as new rows are pasted in - no pivot table to build,
group, or refresh at month-end.

`main.py` (Python 3, standard library only) writes the entry text - the
formula, a worked example, a when-to-use line, and an error checklist - to
`/output/entry.txt`, or to `$MAKEFUN_OUTPUT_DIR/entry.txt` when that
variable is set.

## License

MIT - see [LICENSE](LICENSE).
