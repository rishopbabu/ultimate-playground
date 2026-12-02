class TreeAncestor:
    def __init__(self, n, parent):
        self.levels = max(1, n.bit_length())
        # up[j][v] = the 2^j-th ancestor of v, or -1
        self.up = [list(parent)]
        for j in range(1, self.levels):
            prev = self.up[-1]
            self.up.append([prev[prev[v]] if prev[v] != -1 else -1 for v in range(n)])

    def getKthAncestor(self, node, k):
        j = 0
        while k and node != -1:
            if k & 1:
                if j >= self.levels:
                    return -1
                node = self.up[j][node]
            k >>= 1
            j += 1
        return node
