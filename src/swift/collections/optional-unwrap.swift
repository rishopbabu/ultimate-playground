let ages = ["Ada": 36]

if let age = ages["Ada"] {
    print("Ada is", age)
}

let missing = ages["Linus"] ?? 0
print(missing)

let forced = ages["Ada"]!
print(forced + 1)
