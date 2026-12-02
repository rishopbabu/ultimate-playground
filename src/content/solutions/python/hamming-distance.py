def hammingDistance(x, y):
    diff, count = x ^ y, 0
    while diff:
        diff &= diff - 1
        count += 1
    return count
