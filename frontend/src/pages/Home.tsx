import { Navbar } from "@/components/Navbar";
import { PostCard } from "@/components/PostCard";
import { SuggestedUser } from "@/components/SuggestedUser";
import { getAllPosts, getSuggestedUsers, User, Post } from "@/data/Data";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Code2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function Home() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeed = async () => {
      try {
        setLoading(true);
        const fetchedUsers = await getSuggestedUsers();
        const fetchedPosts = await getAllPosts();
        setSuggestedUsers(Array.isArray(fetchedUsers) ? fetchedUsers : []);
        setPosts(Array.isArray(fetchedPosts) ? fetchedPosts : []);
      } catch (err) {
        console.error("Fetch feed error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadFeed();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-4">
        <h1 className="text-xl font-semibold">
          Welcome back, {user?.fullName || user?.username || "Coder"} 👋
        </h1>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex gap-8">
          {/* Feed */}
          <div className="flex-1 max-w-2xl mx-auto space-y-6">
            {loading ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                Loading posts...
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-8 text-center space-y-4">
                <Code2 className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                <div>
                  <h3 className="text-lg font-semibold">No posts yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Be the first to share a code snippet with the community!
                  </p>
                </div>
                <Link to="/create">
                  <Button className="gap-2 mt-2">
                    <Plus className="w-4 h-4" /> Create Post
                  </Button>
                </Link>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))
            )}
          </div>

          {/* Sidebar - Desktop only */}
          <div className="hidden lg:block w-80">
            <div className="sticky top-24">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-muted-foreground mb-4">
                  Suggestions for you
                </h2>
                <div className="space-y-2">
                  {suggestedUsers.map((sUser) => (
                    <SuggestedUser key={sUser._id || sUser.id} user={sUser} />
                  ))}
                </div>
              </div>

              <div className="mt-8 text-xs text-muted-foreground">
                <p className="mb-2">© 2026 CodeGram</p>
                <p>Built with React, TypeScript & Node.js</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
