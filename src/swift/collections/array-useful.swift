let scores = [72, 95, 88, 61]
print(scores.sorted())
print(scores.sorted(by: >))
print(scores.contains(88))
print(scores.min()!, scores.max()!)
print(scores.reduce(0, +))
print(Array(scores.reversed()))
print(scores[1...2])
print(Array(repeating: 0, count: 3))
