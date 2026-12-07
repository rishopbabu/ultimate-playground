var total = 0
var next = 1
while true {
    total += next
    if total > 20 {
        break
    }
    next += 1
}
print(next, total)
