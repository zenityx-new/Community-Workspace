import { CommentItem } from "@/components/comment/CommentItem";
import type { CommentWithMeta } from "@/lib/data/comments";

type CommentListProps = {
  items: CommentWithMeta[];
  postId: string;
  viewerProfileId: string | null;
  viewerCanModerate: boolean;
};

export function CommentList({ items, postId, viewerProfileId, viewerCanModerate }: CommentListProps) {
  if (items.length === 0) {
    return <p className="py-4 text-center text-sm text-zinc-400">ยังไม่มีคอมเมนต์ — เป็นคนแรกเลย!</p>;
  }

  const topLevel = items.filter((i) => i.comment.parentCommentId === null);
  const repliesByParent = new Map<string, CommentWithMeta[]>();
  for (const item of items) {
    const parentId = item.comment.parentCommentId;
    if (parentId) {
      const list = repliesByParent.get(parentId) ?? [];
      list.push(item);
      repliesByParent.set(parentId, list);
    }
  }

  return (
    <ul className="space-y-4">
      {topLevel.map((item) => (
        <CommentItem
          key={item.comment.id}
          item={item}
          replies={repliesByParent.get(item.comment.id) ?? []}
          postId={postId}
          viewerProfileId={viewerProfileId}
          viewerCanModerate={viewerCanModerate}
        />
      ))}
    </ul>
  );
}
