def wordBreak(s, words):
    ok = [True] + [False] * len(s)
    ws = set(words)
    for end in range(1, len(s) + 1):
        ok[end] = any(ok[st] and s[st:end] in ws for st in range(end))
    return ok[-1]
