class FreqStack:
    def __init__(self):
        self.count = {}
        self.groups = {}  # frequency -> stack of values that reached that frequency
        self.top_freq = 0

    def push(self, val):
        f = self.count.get(val, 0) + 1
        self.count[val] = f
        self.groups.setdefault(f, []).append(val)
        self.top_freq = max(self.top_freq, f)

    def pop(self):
        val = self.groups[self.top_freq].pop()
        self.count[val] -= 1
        if not self.groups[self.top_freq]:
            self.top_freq -= 1
        return val
