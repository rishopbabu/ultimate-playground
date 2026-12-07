let word = "Swift"
print(word[word.startIndex])
let third = word.index(word.startIndex, offsetBy: 2)
print(word[third])
let last = word.index(before: word.endIndex)
print(word[last])
