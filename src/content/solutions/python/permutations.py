def permutations(nums):
    out = []
    def build(path, left):
        if not left:
            out.append(path)
            return
        for i in range(len(left)):
            build(path + [left[i]], left[:i] + left[i + 1:])
    build([], list(nums))
    return out
