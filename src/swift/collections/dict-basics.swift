var capitals = ["Ireland": "Dublin", "France": "Paris", "Japan": "Tokyo"]
print(capitals.count)
print(capitals["France"]!)
capitals["Spain"] = "Madrid"
print(capitals.count)
capitals["Japan"] = "Kyoto"
print(capitals["Japan"]!)
capitals["France"] = nil
print(capitals.count)
print(String(describing: capitals["France"]))
print(capitals.keys.sorted())
print(capitals.values.sorted())
