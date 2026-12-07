let ages = ["Ada": 36, "Grace": 45]
let found = ages["Ada"]
let missing = ages["Linus"]
print(String(describing: found))
print(String(describing: missing))
print(ages["Linus", default: 0])
print(ages["Linus"] ?? -1)
