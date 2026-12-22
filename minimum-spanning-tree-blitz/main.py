"""Minimum spanning tree solver for the make.fun MST Blitz bounty.

Reads the single graph file in the input directory and writes the exact
MST total weight (or -1 when disconnected) to the matching output file.

Method: Kruskal's algorithm.  Edges are ordered by sorting edge indices
with the weight list as the key, so the sort itself runs in C and no
per-edge tuples are built.  Union-find uses path halving and union by
rank; the loop first compares the two endpoints' parents, which rejects
loops, repeated edges and edges inside an already flattened component
without entering either find loop, and it stops as soon as the tree is
complete.

Parsing: the input format is plain decimal integers separated by single
spaces and newlines, so translating those separators to commas turns the
file into a JSON array of integers, which the standard library's C JSON
scanner tokenises and converts far faster than split() + int().  Weights
stay exact Python integers throughout (they can reach 2**62 - 1 and the
answer can pass 2**63).  If the private C scanner is unavailable, the
same numbers are parsed with map(int, data.split()) instead.
"""

from os import environ, listdir, makedirs, path

try:
    from _json import make_scanner

    class _ScannerContext:
        """The attributes CPython's C JSON scanner reads from its context."""

        object_hook = None
        object_pairs_hook = None
        parse_float = float
        parse_int = int
        parse_constant = float
        strict = True
        memo = {}

    _scan = make_scanner(_ScannerContext())
except Exception:  # pragma: no cover - CPython always ships _json
    _scan = None

_SEPARATORS = bytes.maketrans(b" \n", b",,")


def parse_numbers(data):
    """Return every integer in the input, in file order."""
    if _scan is not None:
        try:
            return _scan("[" + data.rstrip().translate(_SEPARATORS).decode() + "]", 0)[0]
        except Exception:
            pass
    return list(map(int, data.split()))


def mst_total(nums):
    """Exact MST weight of the graph in nums, or -1 if disconnected."""
    n = nums[0]
    m = nums[1]
    remaining = n - 1
    if remaining == 0:
        return 0
    if m < remaining:
        return -1

    weights = nums[4::3]
    starts = nums[2::3]
    ends = nums[3::3]

    order = list(range(m))
    order.sort(key=weights.__getitem__)

    parent = list(range(n))
    rank = [0] * n
    total = 0
    for i in order:
        root_u = parent[starts[i]]
        root_v = parent[ends[i]]
        if root_u == root_v:
            continue
        while root_u != (next_u := parent[root_u]):
            parent[root_u] = parent[next_u]
            root_u = next_u
        while root_v != (next_v := parent[root_v]):
            parent[root_v] = parent[next_v]
            root_v = next_v
        if root_u != root_v:
            rank_u = rank[root_u]
            rank_v = rank[root_v]
            if rank_u < rank_v:
                parent[root_u] = root_v
            elif rank_u > rank_v:
                parent[root_v] = root_u
            else:
                parent[root_v] = root_u
                rank[root_u] = rank_u + 1
            total += weights[i]
            remaining -= 1
            if not remaining:
                return total
    return -1


def main():
    input_dir = environ.get("MAKEFUN_INPUT_DIR", "/input")
    output_dir = environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    name = listdir(input_dir)[0]
    with open(path.join(input_dir, name), "rb") as handle:
        data = handle.read()
    answer = mst_total(parse_numbers(data))
    makedirs(output_dir, exist_ok=True)
    out_name = name[:-3] + ".out" if name.endswith(".in") else name + ".out"
    with open(path.join(output_dir, out_name), "w") as handle:
        handle.write(str(answer) + "\n")


if __name__ == "__main__":
    main()
