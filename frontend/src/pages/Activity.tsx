import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { getSuggestedUsers, User } from "@/data/Data";
import { Heart, MessageCircle, UserPlus } from "lucide-react";
import Avvvatars from "avvvatars-react";

export default function Activity() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getSuggestedUsers();
        setUsers(Array.isArray(res) ? res : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const activities = [
    {
      id: "1",
      type: "like",
      user: users[0] || { username: "dev_user1" },
      message: "liked your post",
      time: "2h ago",
    },
    {
      id: "2",
      type: "comment",
      user: users[1] || { username: "coder_pro" },
      message: "commented on your post",
      time: "5h ago",
    },
    {
      id: "3",
      type: "follow",
      user: users[2] || { username: "tech_lead" },
      message: "started following you",
      time: "1d ago",
    },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5" />;
      case "comment":
        return <MessageCircle className="w-5 h-5" />;
      case "follow":
        return <UserPlus className="w-5 h-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Activity</h1>

        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center gap-4 p-4 bg-card border border-border rounded-lg hover:bg-hover transition-colors"
            >
              <Avvvatars value={activity.user.username} size={32} style="shape" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{activity.user.username}</span>{" "}
                  <span className="text-muted-foreground">{activity.message}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
              <div className="text-muted-foreground">{getIcon(activity.type)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
