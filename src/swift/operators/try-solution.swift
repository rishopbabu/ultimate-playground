let age = 70
let isStudent = false

let discounted = age < 13 || age >= 65 || isStudent
let price = discounted ? 6 : 10

print("Ticket price:", price)
print("A teenager?", (13...19).contains(age))
