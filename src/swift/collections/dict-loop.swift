let stock = ["apples": 5, "pears": 0, "plums": 12]
for (fruit, amount) in stock.sorted(by: { $0.key < $1.key }) {
    print(fruit, "->", amount)
}
