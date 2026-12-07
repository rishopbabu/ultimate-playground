let name = "grace hopper"

print(name.uppercased())
print(name.count)
print(name[name.startIndex])

let words = name.split(separator: " ")
print(words.count)
print(words[0].prefix(1).uppercased() + words[0].dropFirst())
