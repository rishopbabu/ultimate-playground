let text = "42"
let number = Int(text)
print(String(describing: number))
print(number == nil)

let bad = Int("forty-two")
print(String(describing: bad))
print(bad == nil)
