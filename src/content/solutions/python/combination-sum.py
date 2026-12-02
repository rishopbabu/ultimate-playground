def combinationSum(candidates, target):
    cands = sorted(candidates)
    out = []
    def go(start, left, path):
        if left == 0:
            out.append(path)
            return
        for i in range(start, len(cands)):
            if cands[i] > left:
                break
            go(i, left - cands[i], path + [cands[i]])
    go(0, target, [])
    return out
