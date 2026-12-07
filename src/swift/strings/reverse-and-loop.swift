let word = "stressed"
print(String(word.reversed()))
var vowels = 0
for letter in word {
    if "aeiou".contains(letter) {
        vowels += 1
    }
}
print("vowels:", vowels)
