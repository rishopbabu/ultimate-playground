var word = "Swift"
word.insert("!", at: word.endIndex)
print(word)
word.insert(contentsOf: " rocks", at: word.index(before: word.endIndex))
print(word)
word.removeLast()
print(word)
word.removeAll()
print(word.isEmpty)
