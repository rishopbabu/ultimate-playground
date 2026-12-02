def countPrimes(n):
    if n < 3:
        return 0
    composite = bytearray(n)
    p = 2
    while p * p < n:
        if not composite[p]:
            for m in range(p * p, n, p):
                composite[m] = 1
        p += 1
    return sum(1 for k in range(2, n) if not composite[k])
