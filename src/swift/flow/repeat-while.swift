var attempts = 0
repeat {
    attempts += 1
    print("attempt", attempts)
} while attempts < 3

var never = 10
while never < 5 {
    print("this never prints")
    never += 1
}
print("done")
