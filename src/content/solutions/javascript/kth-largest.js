function findKthLargest(nums, k) {
  // Simple O(n log n) version: JS has no built-in heap. See Approaches for heap / quickselect.
  return [...nums].sort((a, b) => b - a)[k - 1];
}
