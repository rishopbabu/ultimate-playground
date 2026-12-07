outer: for row in 1...3 {
    for column in 1...3 {
        if row * column == 4 {
            print("found at row \(row), column \(column)")
            break outer
        }
    }
}
print("finished")
