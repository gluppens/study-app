import { ContentNode } from '@/lib/domain/types';
import {
  addHeading,
  addTextBlock,
  deleteNode,
  moveNode,
  renameNode,
  setCollapsed,
  updateTextBlock
} from './tree-actions';
import { applyHeadingNumbering, buildTree, TreeNode } from './tree-utils';

type CollapsedMap = Record<string, boolean>;

function Row({ node, courseId, sectionId, collapsed }: { node: TreeNode; courseId: string; sectionId: string; collapsed: CollapsedMap }) {
  if (node.node_type === 'root') {
    return (
      <div className="space-y-1">
        {node.children.map((child) => (
          <Row key={child.id} node={child} courseId={courseId} sectionId={sectionId} collapsed={collapsed} />
        ))}
      </div>
    );
  }

  const indent = `${node.depth * 12}px`;
  const isCollapsed = collapsed[node.id];

  return (
    <div className="space-y-1">
      <div className="rounded border border-slate-200 bg-white p-2" style={{ marginLeft: indent }}>
        <div className="mb-1 flex flex-wrap items-center gap-1 text-xs">
          <span className="rounded bg-slate-100 px-1">{node.node_type}</span>
          {node.numbering && <span className="font-mono text-slate-600">{node.numbering}</span>}
          <span className="rounded bg-amber-50 px-1">flashcards:{node.flashcard_status}</span>
          <span className="rounded bg-cyan-50 px-1">appendix:{node.appendix_status}</span>
        </div>

        {node.node_type === 'heading' ? (
          <div className="space-y-1">
            <form action={renameNode} className="flex gap-1">
              <input type="hidden" name="courseId" value={courseId} />
              <input type="hidden" name="nodeId" value={node.id} />
              <input name="title" defaultValue={node.title ?? ''} />
              <button type="submit">Rename</button>
            </form>
            <div className="flex flex-wrap gap-1">
              <form action={addHeading}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="parentId" value={node.id} /><input type="hidden" name="title" value="Untitled" /><button type="submit">+ Child H</button></form>
              <form action={moveNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><input type="hidden" name="direction" value="up" /><button type="submit">↑</button></form>
              <form action={moveNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><input type="hidden" name="direction" value="down" /><button type="submit">↓</button></form>
              <form action={moveNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><input type="hidden" name="direction" value="indent" /><button type="submit">→</button></form>
              <form action={moveNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><input type="hidden" name="direction" value="outdent" /><button type="submit">←</button></form>
              <form action={addTextBlock}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="parentId" value={node.id} /><input type="hidden" name="plainText" value="" /><button type="submit">+ Text</button></form>
              <form action={setCollapsed}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><input type="hidden" name="isCollapsed" value={String(!isCollapsed)} /><button type="submit">{isCollapsed ? 'Expand' : 'Collapse'}</button></form>
              <form action={deleteNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><button type="submit">Delete</button></form>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <form action={updateTextBlock} className="space-y-1">
              <input type="hidden" name="courseId" value={courseId} />
              <input type="hidden" name="nodeId" value={node.id} />
              <textarea name="plainText" rows={3} defaultValue={(node as TreeNode & { plain_text?: string }).plain_text ?? ''} />
              <button type="submit">Save text</button>
            </form>
            <div className="flex gap-1">
              <form action={addTextBlock}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="parentId" value={node.parent_id ?? ''} /><input type="hidden" name="plainText" value="" /><button type="submit">+ Sibling Text</button></form>
              <form action={addHeading}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="parentId" value={node.parent_id ?? ''} /><input type="hidden" name="title" value="Untitled" /><button type="submit">+ Sibling H</button></form>
              <form action={deleteNode}><input type="hidden" name="courseId" value={courseId} /><input type="hidden" name="nodeId" value={node.id} /><button type="submit">Delete</button></form>
            </div>
          </div>
        )}
      </div>

      {!isCollapsed && node.children.map((child) => <Row key={child.id} node={child} courseId={courseId} sectionId={sectionId} collapsed={collapsed} />)}
    </div>
  );
}

export function OutlineView({
  nodes,
  courseId,
  sectionId,
  collapsed
}: {
  nodes: ContentNode[];
  courseId: string;
  sectionId: string;
  collapsed: CollapsedMap;
}) {
  const tree = applyHeadingNumbering(buildTree(nodes));
  const root = tree[0];

  if (!root) {
    return <div className="rounded border border-dashed border-slate-300 p-3 text-sm">No content nodes yet.</div>;
  }

  return (
    <div className="space-y-2">
      {root.children.map((node) => (
        <Row key={node.id} node={node} courseId={courseId} sectionId={sectionId} collapsed={collapsed} />
      ))}
      <form action={addHeading} className="flex gap-1">
        <input type="hidden" name="courseId" value={courseId} />
        <input type="hidden" name="sectionId" value={sectionId} />
        <input type="hidden" name="parentId" value={root.id} />
        <input type="hidden" name="title" value="Untitled" />
        <button type="submit">Add top heading</button>
      </form>
    </div>
  );
}
