class WordDictionary {
  constructor() { this.root = {}; }
  addWord(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};
    node.$ = true;
  }
  search(word) {
    const go = (node, i) => {
      if (i === word.length) return node.$ === true;
      const ch = word[i];
      if (ch === '.') return Object.keys(node).some((k) => k !== '$' && go(node[k], i + 1));
      return ch in node && go(node[ch], i + 1);
    };
    return go(this.root, 0);
  }
}
