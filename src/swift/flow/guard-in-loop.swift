let inputs = ["12", "abc", "7", ""]
var total = 0
for text in inputs {
    guard let number = Int(text) else {
        print("skipping", text.isEmpty ? "(empty)" : text)
        continue
    }
    total += number
}
print("total:", total)
