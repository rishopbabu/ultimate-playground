function coinChange(coins, amount) {
  const INF = amount + 1, dp = [0, ...new Array(amount).fill(INF)];
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  return dp[amount] === INF ? -1 : dp[amount];
}
