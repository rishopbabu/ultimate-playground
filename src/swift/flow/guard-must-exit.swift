for text in ["5", "x"] {
    guard let number = Int(text) else {
        print("not a number:", text)
    }
    print(number * 2)
}
