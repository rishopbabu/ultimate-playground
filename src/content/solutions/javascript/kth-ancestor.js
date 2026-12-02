class TreeAncestor {
  constructor(n, parent) {
    this.levels = Math.max(1, n.toString(2).length);
    // up[j][v] = the 2^j-th ancestor of v, or -1
    this.up = [[...parent]];
    for (let j = 1; j < this.levels; j++) {
      const prev = this.up[j - 1];
      this.up.push(prev.map((p) => (p === -1 ? -1 : prev[p])));
    }
  }
  getKthAncestor(node, k) {
    for (let j = 0; k && node !== -1; j++, k = Math.floor(k / 2)) {
      if (k & 1) {
        if (j >= this.levels) return -1;
        node = this.up[j][node];
      }
    }
    return node;
  }
}
