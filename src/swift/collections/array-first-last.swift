let letters = ["a", "b", "c"]
print(letters.first!)
print(letters.last!)
let empty: [String] = []
print(String(describing: empty.first))
print(String(describing: letters.firstIndex(of: "c")))
print(String(describing: letters.firstIndex(of: "z")))
