class NumArray {
  constructor(nums) {
    this.n = nums.length;
    this.vals = [...nums];
    this.tree = new Array(this.n + 1).fill(0);
    nums.forEach((v, i) => this._add(i + 1, v));
  }
  _add(i, delta) {
    for (; i <= this.n; i += i & -i) this.tree[i] += delta;
  }
  _prefix(i) {
    let total = 0;
    for (; i > 0; i -= i & -i) total += this.tree[i];
    return total;
  }
  update(index, val) {
    this._add(index + 1, val - this.vals[index]);
    this.vals[index] = val;
  }
  sumRange(left, right) {
    return this._prefix(right + 1) - this._prefix(left);
  }
}
