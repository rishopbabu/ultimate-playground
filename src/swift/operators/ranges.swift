let closed = 1...5
let halfOpen = 1..<5
print(closed.contains(5))
print(halfOpen.contains(5))
print(Array(closed))
print(Array(halfOpen))
print(closed.count, halfOpen.count)
let ageGroup = 13...19
print(ageGroup.contains(15), ageGroup.contains(20))
