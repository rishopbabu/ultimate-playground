for point in [(3, 3), (2, 5)] {
    switch point {
    case let (x, y) where x == y:
        print("on the diagonal, at \(x)")
    case let (x, y):
        print("at \(x), \(y)")
    }
}
