let people = 7
let pizzaSlices = 20

let slicesEach = pizzaSlices / people
let slicesLeft = pizzaSlices % people
let average = Double(pizzaSlices) / Double(people)

print("Each person gets", slicesEach, "slices")
print("Slices left over:", slicesLeft)
print("The exact share is \(average)")
