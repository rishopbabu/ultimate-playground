let notFound = (404, "Not Found")
print(notFound.0)
print(notFound.1)

let (code, reason) = notFound
print("Error \(code): \(reason)")

let status = (code: 200, reason: "OK")
print(status.code, status.reason)
