class Trie {
  constructor() { this.root = {}; }
  insert(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};
    node.$ = true;
  }
  _walk(text) {
    let node = this.root;
    for (const ch of text) { node = node[ch]; if (!node) return null; }
    return node;
  }
  search(word) { const n = this._walk(word); return !!n && n.$ === true; }
  startsWith(prefix) { return this._walk(prefix) !== null; }
}
