import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { User } from "@/data/Data";
import Avvvatars from "avvvatars-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SuggestedUserProps {
  user: User;
}

export const SuggestedUser = ({ user }: SuggestedUserProps) => {
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [following, setFollowing] = useState(
    user.followers?.includes(authUser?._id || "") || false
  );

  const handleFollowToggle = async () => {
    try {
      const userId = user._id || user.id;
      if (!userId) return;

      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const res = await axios.post(
        `${baseUrl}/api/auth/follow/${userId}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        setFollowing(res.data.following);
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Follow error:", error);
      toast.error("Action failed");
    }
  };

  const userId = user._id || user.id;

  return (
    <div className="flex items-center gap-3 py-2">
      <Link to={`/profile/${userId}`}>
        <Avvvatars value={user.username} size={32} style="shape" />
      </Link>
      <div className="flex-1 min-w-0">
        <Link
          to={`/profile/${userId}`}
          className="block font-semibold text-sm hover:opacity-60 transition-opacity truncate"
        >
          {user.username}
        </Link>
        <p className="text-xs text-muted-foreground truncate">{user.fullName}</p>
      </div>
      <div className="flex items-center gap-2">
        {user.githubUsername && (
          <a
            href={`https://github.com/${user.githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
        )}
        <button
          onClick={handleFollowToggle}
          className={cn(
            "text-xs font-semibold hover:opacity-60 transition-opacity",
            following ? "text-muted-foreground" : "text-primary"
          )}
        >
          {following ? "Unfollow" : "Follow"}
        </button>
      </div>
    </div>
  );
};
