def eraseOverlapIntervals(intervals):
    end = float("-inf")
    keep = 0
    for s, e in sorted(intervals, key=lambda p: p[1]):
        if s >= end:
            keep += 1
            end = e
    return len(intervals) - keep
