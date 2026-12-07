for point in [(0, 0), (2, 0), (0, 5), (3, 4)] {
    switch point {
    case (0, 0):
        print(point, "is the origin")
    case (_, 0):
        print(point, "is on the horizontal line")
    case (0, _):
        print(point, "is on the vertical line")
    default:
        print(point, "is somewhere else")
    }
}
