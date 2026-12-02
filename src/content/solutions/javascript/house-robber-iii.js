function rob(root) {
  const go = (node) => {
    if (!node) return [0, 0]; // [best if this node is robbed, best if skipped]
    const [lt, ls] = go(node.left), [rt, rs] = go(node.right);
    return [node.val + ls + rs, Math.max(lt, ls) + Math.max(rt, rs)];
  };
  return Math.max(...go(root));
}
