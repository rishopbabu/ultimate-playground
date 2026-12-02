def shortestPalindrome(s):
    combined = s + "#" + s[::-1]
    table = [0] * len(combined)
    k = 0
    for i in range(1, len(combined)):
        while k and combined[i] != combined[k]:
            k = table[k - 1]
        if combined[i] == combined[k]:
            k += 1
        table[i] = k
    return s[table[-1]:][::-1] + s
