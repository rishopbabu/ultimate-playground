def strStr(haystack, needle):
    if not needle:
        return 0
    table = [0] * len(needle)
    k = 0
    for i in range(1, len(needle)):
        while k and needle[i] != needle[k]:
            k = table[k - 1]
        if needle[i] == needle[k]:
            k += 1
        table[i] = k
    j = 0
    for i, ch in enumerate(haystack):
        while j and ch != needle[j]:
            j = table[j - 1]
        if ch == needle[j]:
            j += 1
        if j == len(needle):
            return i - j + 1
    return -1
