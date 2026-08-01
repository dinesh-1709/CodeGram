import { useState, useEffect } from "react";
import { Heart, MessageCircle, Bookmark, Share2, Github, Trash2 } from "lucide-react";
import Avvvatars from "avvvatars-react";
import { Post, Comment } from "@/data/Data";
import { cn } from "@/lib/utils";
import axios from "axios";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { toast } from "sonner";

interface PostCardProps {
  post: Post;
}

export const PostCard = ({ post }: PostCardProps) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [liked, setLiked] = useState(post.isLiked);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [expanded, setExpanded] = useState(false);

  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const response = await axios.get(
        `${baseUrl}/api/post/${post._id}/comments`,
        { withCredentials: true }
      );
      setComments(response.data.comments || []);
      setCommentsCount(response.data.comments?.length || 0);
    } catch (error) {
      console.error("Failed to load comments:", error);
      toast.error("Failed to load comments");
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (isCommentsOpen) {
      fetchComments();
    }
  }, [isCommentsOpen]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await axios.post(
        `${baseUrl}/api/post/${post._id}/comment/add`,
        { text: newComment },
        { withCredentials: true }
      );
      if (response.data.success) {
        setComments((prev) => [...prev, response.data.comment]);
        setCommentsCount((prev) => prev + 1);
        setNewComment("");
        toast.success("Comment added successfully");
      }
    } catch (error) {
      console.error("Failed to add comment:", error);
      toast.error("Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const response = await axios.delete(
        `${baseUrl}/api/post/comment/${commentId}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        setCommentsCount((prev) => prev - 1);
        toast.success("Comment deleted successfully");
      }
    } catch (error) {
      console.error("Failed to delete comment:", error);
      toast.error("Failed to delete comment");
    }
  };

  const MAX_LINES = 18;

  const codeLines = post.code.split("\n");
  const isLongCode = codeLines.length > MAX_LINES;

  const displayedCode =
    expanded || !isLongCode
      ? post.code
      : codeLines.slice(0, MAX_LINES).join("\n");

 const handleLike = async () => {
  try {
    const response = await axios.post(
      `${baseUrl}/api/post/like/${post._id}`,
      {},
      {
        withCredentials: true,
      }
    );

    setLiked(response.data.liked);
    setLikesCount(response.data.likesCount);
  } catch (error) {
    console.log(error);
  }
};
  return (
    <article className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        {/* LEFT: Avatar + Username */}
        <div className="flex items-center gap-3">
          <Avvvatars value={post.author?.username || "user"} size={48} style="shape" />

          <div>
            <span className="font-semibold text-sm">
              {post.author?.username || "Anonymous"}
            </span>
            <div className="text-xs text-muted-foreground">
              {(post as any).createdAt ? new Date((post as any).createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) : "Recently"}
            </div>
          </div>
        </div>

        {/* RIGHT: GitHub username */}
        {post.author.githubUsername && (
          <a
            href={`https://github.com/${post.author.githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="w-4 h-4" />
            {post.author.githubUsername}
          </a>
        )}
      </div>

      {/* Code Snippet */}
      <div className="mx-4 mb-3 bg-code-bg border border-code-border rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-code-border">
          <span className="text-xs font-medium">{post.title}</span>
          <span className="text-xs bg-secondary px-2 py-1 rounded">
            {post.language}
          </span>
        </div>

        <pre className="p-4 overflow-x-auto text-sm">
          <code className="text-foreground whitespace-pre-wrap">
            {displayedCode}
          </code>
        </pre>

        {isLongCode && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full text-center py-2 text-sm text-muted-foreground hover:text-foreground border-t border-code-border transition-colors"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 px-4 pb-2">
        <button
          onClick={handleLike}
          className="hover:opacity-60 transition-opacity"
          aria-label="Like post"
        >
          <Heart
  className={cn(
    "w-6 h-6 transition-all",
    liked && "fill-red-500 text-red-500"
  )}
  strokeWidth={2}
/>
        </button>
        <button
          onClick={() => setIsCommentsOpen(true)}
          className="hover:opacity-60 transition-opacity"
          aria-label="Comment"
        >
          <MessageCircle className="w-6 h-6" strokeWidth={2} />
        </button>
        <button
          className="hover:opacity-60 transition-opacity"
          aria-label="Share"
        >
          <Share2 className="w-6 h-6" strokeWidth={2} />
        </button>
        <button
          onClick={() => setSaved(!saved)}
          className="ml-auto hover:opacity-60 transition-opacity"
          aria-label="Save post"
        >
          <Bookmark
            className={cn("w-6 h-6", saved && "fill-foreground")}
            strokeWidth={2}
          />
        </button>
      </div>

    <div className="px-4 pb-2">
  <p className="text-sm font-semibold">
    {likesCount} likes
  </p>
</div>
      {/* Caption */}
      <div className="px-4 pb-3">
        <p className="text-sm">
          <span className="font-semibold mr-2">{post.author.username}</span>
          {post.caption}
        </p>
        {commentsCount > 0 && (
          <button
            onClick={() => setIsCommentsOpen(true)}
            className="text-sm text-muted-foreground mt-1 hover:text-foreground transition-colors"
          >
            View all {commentsCount} comments
          </button>
        )}
      </div>

      <Dialog open={isCommentsOpen} onOpenChange={setIsCommentsOpen}>
        <DialogContent className="sm:max-w-[500px] bg-background border border-border flex flex-col h-[500px] p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b border-border">
            <DialogTitle className="text-base font-semibold">Comments</DialogTitle>
          </DialogHeader>

          {/* Comments List */}
          <ScrollArea className="flex-1 p-4">
            {loadingComments ? (
              <div className="flex items-center justify-center h-full py-8 text-sm text-muted-foreground">
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-muted-foreground">
                <MessageCircle className="w-8 h-8 mb-2 opacity-40" />
                No comments yet. Be the first to comment!
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => {
                  const isCommentOwner = user && comment.author._id === user._id;
                  const isPostOwner = user && post.author._id === user._id;
                  const canDelete = isCommentOwner || isPostOwner;

                  return (
                    <div key={comment._id} className="flex gap-3 text-sm group items-start justify-between">
                      <div className="flex gap-3 items-start flex-1 min-w-0">
                        <Avvvatars value={comment.author.username} size={32} style="shape" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-xs leading-none mb-1">
                            {comment.author.username}
                          </p>
                          <p className="text-foreground break-words text-sm pr-4">
                            {comment.text}
                          </p>
                          <span className="text-[10px] text-muted-foreground block mt-1">
                            {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : ""}
                          </span>
                        </div>
                      </div>
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          {/* Add Comment Input */}
          <form onSubmit={handleAddComment} className="p-4 border-t border-border bg-card flex gap-2 items-center">
            <Input
              type="text"
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 bg-background border-border"
              disabled={submittingComment}
            />
            <Button
              type="submit"
              size="sm"
              disabled={submittingComment || !newComment.trim()}
              className="bg-primary text-primary-foreground font-semibold hover:bg-primary/90"
            >
              {submittingComment ? "Posting..." : "Post"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  );
};
