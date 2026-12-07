var shopping = ["milk", "eggs"]
shopping.append("bread")
print(shopping)
shopping.insert("butter", at: 1)
print(shopping)
let removed = shopping.remove(at: 0)
print(removed)
print(shopping)
shopping += ["jam", "tea"]
print(shopping.count)
shopping[0] = "cheese"
print(shopping)
shopping.removeLast()
print(shopping)
