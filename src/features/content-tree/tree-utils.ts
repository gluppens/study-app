import { ContentNode } from '@/lib/domain/types';

export type TreeNode = ContentNode & { children: TreeNode[]; numbering?: string };

export function buildTree(nodes: ContentNode[]): TreeNode[] {
  const byParent = new Map<string | null, TreeNode[]>();
  const treeNodes = nodes.map((n) => ({ ...n, children: [] as TreeNode[] }));
  for (const node of treeNodes) {
    const list = byParent.get(node.parent_id) ?? [];
    list.push(node);
    byParent.set(node.parent_id, list);
  }
  for (const list of byParent.values()) list.sort((a, b) => a.position - b.position);

  for (const node of treeNodes) {
    node.children = byParent.get(node.id) ?? [];
  }

  return (byParent.get(null) ?? []).filter((n) => n.node_type === 'root');
}

export function applyHeadingNumbering(roots: TreeNode[]): TreeNode[] {
  const walk = (node: TreeNode, prefix: number[]) => {
    let headingCounter = 0;
    node.children.forEach((child) => {
      if (child.node_type === 'heading') {
        headingCounter += 1;
        const value = [...prefix, headingCounter];
        child.numbering = value.join('.');
        walk(child, value);
      }
      if (child.node_type === 'text_block') {
        child.numbering = '';
      }
    });
  };

  roots.forEach((r) => walk(r, []));
  return roots;
}

export function toParagraphsJson(plainText: string) {
  return plainText
    .split('\n')
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ text }));
}
