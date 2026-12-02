from math import factorial

def getPermutation(n, k):
    digits = [str(i) for i in range(1, n + 1)]
    k -= 1
    out = []
    for i in range(n, 0, -1):
        block = factorial(i - 1)
        idx, k = divmod(k, block)
        out.append(digits.pop(idx))
    return "".join(out)
