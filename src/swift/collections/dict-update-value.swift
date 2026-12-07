var scores = ["Ada": 10]
let old = scores.updateValue(15, forKey: "Ada")
print(String(describing: old))
let first = scores.updateValue(7, forKey: "Grace")
print(String(describing: first))
print(scores.removeValue(forKey: "Ada")!)
print(scores.count)
