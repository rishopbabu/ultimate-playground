function recoverTree(root) {
  // In-order traversal of a valid BST is increasing: two swapped nodes break that order in one or two places.
  let first = null, second = null, prev = null;
  const stack = [];
  let node = root;
  while (stack.length || node) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (prev && prev.val > node.val) {
      if (!first) first = prev;
      second = node;
    }
    prev = node;
    node = node.right;
  }
  [first.val, second.val] = [second.val, first.val];
  return root;
}
