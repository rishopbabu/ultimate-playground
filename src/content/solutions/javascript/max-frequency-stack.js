class FreqStack {
  constructor() { this.count = new Map(); this.groups = new Map(); this.topFreq = 0; }
  push(val) {
    const f = (this.count.get(val) || 0) + 1;
    this.count.set(val, f);
    if (!this.groups.has(f)) this.groups.set(f, []);
    this.groups.get(f).push(val);
    this.topFreq = Math.max(this.topFreq, f);
  }
  pop() {
    const group = this.groups.get(this.topFreq);
    const val = group.pop();
    this.count.set(val, this.count.get(val) - 1);
    if (!group.length) this.topFreq--;
    return val;
  }
}
