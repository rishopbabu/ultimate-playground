for temperature in [35, 24, 12] {
    if temperature > 30 {
        print(temperature, "Hot day")
    } else if temperature > 20 {
        print(temperature, "Nice day")
    } else {
        print(temperature, "Cool day")
    }
}
