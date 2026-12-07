let score = 72

switch score {
case 90...100:
    print("A")
case 80..<90:
    print("B")
case 60..<80:
    print("C")
case 0..<60:
    print("Try again")
default:
    print("Not a valid score")
}
