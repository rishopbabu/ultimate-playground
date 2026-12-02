def rob(root):
    def go(node):
        if node is None:
            return (0, 0)  # (best if this node is robbed, best if skipped)
        lt, ls = go(node.left)
        rt, rs = go(node.right)
        return (node.val + ls + rs, max(lt, ls) + max(rt, rs))
    return max(go(root))
