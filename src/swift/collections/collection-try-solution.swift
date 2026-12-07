let votes = ["pizza", "tacos", "pizza", "sushi", "tacos", "pizza"]

var tally: [String: Int] = [:]
for vote in votes {
    tally[vote, default: 0] += 1
}

print("Dishes:", tally.keys.sorted())
print("Pizza:", tally["pizza"] ?? 0)
print("Salad:", tally["salad"] ?? 0)
print("Different dishes:", Set(votes).count)
