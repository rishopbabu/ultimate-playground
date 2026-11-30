def maxProfit(prices):
    lowest, best = float('inf'), 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best
