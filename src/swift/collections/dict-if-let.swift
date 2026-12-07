let phoneBook = ["Ada": "555-0100", "Grace": "555-0199"]
let wanted = "Grace"

if let number = phoneBook[wanted] {
    print("Calling", wanted, "on", number)
} else {
    print("No number for", wanted)
}

if let number = phoneBook["Linus"] {
    print("Calling Linus on", number)
} else {
    print("No number for Linus")
}
