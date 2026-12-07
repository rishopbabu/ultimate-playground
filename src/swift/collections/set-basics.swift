var colours: Set<String> = ["red", "green", "red", "blue"]
print(colours.count)
colours.insert("yellow")
colours.insert("red")
print(colours.count)
print(colours.contains("green"))
colours.remove("green")
print(colours.contains("green"))
print(colours.sorted())
