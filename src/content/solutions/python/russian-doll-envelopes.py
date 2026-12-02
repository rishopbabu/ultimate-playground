from bisect import bisect_left

def maxEnvelopes(envelopes):
    # width ascending; for equal widths, height descending so equal widths can never chain
    ordered = sorted(envelopes, key=lambda e: (e[0], -e[1]))
    tails = []
    for _, h in ordered:
        i = bisect_left(tails, h)
        if i == len(tails):
            tails.append(h)
        else:
            tails[i] = h
    return len(tails)
