let evens: Set = [2, 4, 6, 8]
let smalls: Set = [1, 2, 3, 4]
print(evens.union(smalls).sorted())
print(evens.intersection(smalls).sorted())
print(evens.subtracting(smalls).sorted())
print(evens.symmetricDifference(smalls).sorted())
print(Set([2, 4]).isSubset(of: evens))
print(evens.isDisjoint(with: [1, 3, 5]))
