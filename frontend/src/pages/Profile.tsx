// src/pages/Profile.tsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setUser as setAuthUser } from "@/redux/authSlice";
import axios from "axios";
import {
  Github,
  Grid,
  Code,
  MoreVertical,
  Trash2,
  Share2,
} from "lucide-react";
import Avvvatars from "avvvatars-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { RootState } from "@/redux/store";
import { getGithubRepos } from "@/data/Data";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/* ---------------- TYPES ---------------- */

type Tab = "posts" | "repos";

interface Post {
  _id: string;
  language: string;
  code: string;
  author: {
    _id: string;
    username: string;
  };
  createdAt: string;
}

interface UserProfile {
  _id: string;
  username: string;
  fullName: string;
  bio?: string;
  githubUsername?: string;
  posts?: Post[];
  followers?: string[];
  following?: string[];
}

interface GithubRepo {
  name: string;
  description: string;
  html_url: string;
}

/* ---------------- COMPONENT ---------------- */

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const authUser = useSelector((state: RootState) => state.auth.user);

  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [githubRepos, setGithubRepos] = useState<GithubRepo[]>([]);

  // modal & UI states
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const [sharePost, setSharePost] = useState<Post | null>(null);

  // edit profile
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    bio: "",
    githubUsername: "",
  });

  const isOwnProfile = authUser && user ? authUser._id === user._id : false;
  const userPosts = user?.posts || [];

  const dispatch = useDispatch();
  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

  /* ---------------- FETCH PROFILE ---------------- */

  useEffect(() => {
    if (!id) return;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${baseUrl}/api/auth/profile/${id}`,
          { withCredentials: true }
        );
        if (res.data.success) setUser(res.data.user);
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  /* ---------------- FETCH GITHUB ---------------- */

  useEffect(() => {
    if (!user?.githubUsername) return;
    getGithubRepos(user.githubUsername).then(setGithubRepos);
  }, [user]);

  /* ---------------- HANDLERS ---------------- */

  const resetAllOverlays = () => {
    setActivePost(null);
    setDeletePostId(null);
    setSharePost(null);
    setOpenMenuPostId(null);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(
        `${baseUrl}/api/post/delete/${deletePostId}`,
        { withCredentials: true }
      );

      setUser((prev) =>
        prev
          ? {
              ...prev,
              posts: prev.posts?.filter((p) => p._id !== deletePostId),
            }
          : prev
      );

      toast.success("Post deleted");
      resetAllOverlays();
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleEditSave = async () => {
    try {
      const res = await axios.put(
        `${baseUrl}/api/auth/profile/update`,
        editForm,
        { withCredentials: true }
      );

      if (res.data.success && res.data.user) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                fullName: res.data.user.fullName,
                username: res.data.user.username,
                bio: res.data.user.bio,
                githubUsername: res.data.user.githubUsername,
              }
            : prev
        );
        dispatch(setAuthUser(res.data.user));
        toast.success("Profile updated");
        setEditOpen(false);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const isFollowing = user?.followers?.includes(authUser?._id || "") || false;

  const handleFollowToggle = async () => {
    if (!user) return;
    try {
      const res = await axios.post(
        `${baseUrl}/api/auth/follow/${user._id}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setUser((prev) => {
          if (!prev) return null;
          const currentFollowers = prev.followers || [];
          const updatedFollowers = res.data.following
            ? [...currentFollowers, authUser?._id || ""]
            : currentFollowers.filter((id) => id !== authUser?._id);
          return {
            ...prev,
            followers: updatedFollowers,
          };
        });
      }
    } catch {
      toast.error("Action failed");
    }
  };

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="p-8 text-center">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="p-8 text-center">Profile not found</div>
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* HEADER */}
        <div className="flex gap-6 mb-8 items-center">
          <Avvvatars value={user.username} size={96} style="shape" />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{user.username}</h1>

              {isOwnProfile ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    resetAllOverlays();
                    setEditForm({
                      fullName: user.fullName,
                      username: user.username,
                      bio: user.bio || "",
                      githubUsername: user.githubUsername || "",
                    });
                    setEditOpen(true);
                  }}
                >
                  Edit Profile
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant={isFollowing ? "outline" : "default"}
                  onClick={handleFollowToggle}
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </Button>
              )}
            </div>

            <p className="font-medium">{user.fullName}</p>

            <div className="flex gap-6 my-2 text-sm">
              <span><strong>{userPosts.length}</strong> posts</span>
              <span><strong>{user.followers?.length || 0}</strong> followers</span>
              <span><strong>{user.following?.length || 0}</strong> following</span>
            </div>

            {user.bio && (
              <p className="text-sm text-muted-foreground">{user.bio}</p>
            )}

            {user.githubUsername && (
              <a
                href={`https://github.com/${user.githubUsername}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm mt-2"
              >
                <Github size={14} /> @{user.githubUsername}
              </a>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="flex justify-center gap-12 border-t border-border">
          {[{ key: "posts", icon: Grid }, { key: "repos", icon: Code }].map(
            ({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as Tab)}
                className={`flex items-center gap-2 py-4 uppercase text-sm font-semibold border-t-2 ${
                  activeTab === key
                    ? "border-foreground"
                    : "border-transparent text-muted-foreground"
                }`}
              >
                <Icon size={16} />
                {key}
              </button>
            )
          )}
        </div>

        {/* POSTS */}
        {activeTab === "posts" && (
          <div className="grid grid-cols-3 gap-4 mt-6">
            {userPosts.map((post) => (
              <div
                key={post._id}
                onClick={() => {
                  resetAllOverlays();
                  setActivePost(post);
                }}
                className="aspect-square bg-card border border-border rounded-lg p-3 cursor-pointer hover:bg-muted/40"
              >
                <div className="flex justify-between mb-2">
                  <span className="text-xs bg-secondary px-2 py-1 rounded">
                    {post.language}
                  </span>

                  <DropdownMenu
                    modal={false}
                    open={openMenuPostId === post._id}
                    onOpenChange={(o) =>
                      setOpenMenuPostId(o ? post._id : null)
                    }
                  >
                    <DropdownMenuTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 hover:bg-muted rounded"
                      >
                        <MoreVertical size={16} />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setSharePost(post);
                          setOpenMenuPostId(null);
                        }}
                      >
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                      </DropdownMenuItem>

                      {isOwnProfile && (
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletePostId(post._id);
                            setOpenMenuPostId(null);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <pre className="text-xs overflow-hidden">
                  <code>{post.code.slice(0, 100)}...</code>
                </pre>
              </div>
            ))}
          </div>
        )}

        {/* REPOS */}
        {activeTab === "repos" && (
          <div className="space-y-4 mt-6">
            {githubRepos.map((repo, idx) => (
              <div key={idx} className="border border-border rounded-lg p-4">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold"
                >
                  {repo.name}
                </a>
                <p className="text-sm text-muted-foreground">
                  {repo.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DELETE */}
      <AlertDialog
        open={!!deletePostId}
        onOpenChange={(o) => !o && setDeletePostId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletePostId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600"
              onClick={handleDeleteConfirm}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* SHARE */}
      <Dialog
        open={!!sharePost}
        onOpenChange={(o) => {
          if (!o) {
            setSharePost(null);
            setOpenMenuPostId(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Post</DialogTitle>
          </DialogHeader>
          <Input
            readOnly
            value={
              sharePost
                ? `${window.location.origin}/post/${sharePost._id}`
                : ""
            }
          />
          <Button
            onClick={() => {
              navigator.clipboard.writeText(
                `${window.location.origin}/post/${sharePost?._id}`
              );
              toast.success("Link copied");
            }}
          >
            Copy Link
          </Button>
        </DialogContent>
      </Dialog>

      {/* POST POPUP */}
      <Dialog
        open={!!activePost}
        onOpenChange={(o) => {
          if (!o) resetAllOverlays();
        }}
      >
        <DialogContent className="max-w-3xl">
          {activePost && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <Avvvatars
                    value={activePost.author.username}
                    size={36}
                    style="shape"
                  />
                  {activePost.author.username}
                </DialogTitle>
              </DialogHeader>

              <span className="text-xs bg-secondary px-2 py-1 rounded">
                {activePost.language}
              </span>

              <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-[400px]">
                <code>{activePost.code}</code>
              </pre>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* EDIT PROFILE */}
      <Dialog open={editOpen} onOpenChange={(o) => !o && setEditOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <Input
                value={editForm.fullName}
                onChange={(e) =>
                  setEditForm({ ...editForm, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Username</label>
              <Input
                value={editForm.username}
                onChange={(e) =>
                  setEditForm({ ...editForm, username: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Bio</label>
              <Input
                value={editForm.bio}
                onChange={(e) =>
                  setEditForm({ ...editForm, bio: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">GitHub Username</label>
              <Input
                value={editForm.githubUsername}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    githubUsername: e.target.value,
                  })
                }
              />
            </div>

            <Button onClick={handleEditSave}>Save Changes</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
