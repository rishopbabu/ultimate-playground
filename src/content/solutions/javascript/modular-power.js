function modularPower(base, exp, mod) {
  const m = BigInt(mod);
  let result = 1n % m, b = BigInt(base) % m, e = BigInt(exp);
  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(result);
}
