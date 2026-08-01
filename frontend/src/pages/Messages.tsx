import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Send } from "lucide-react";
import Avvvatars from "avvvatars-react";

const users = [
  { id: 1, username: "alex_dev" },
  { id: 2, username: "code_master" },
  { id: 3, username: "react_guru" },
];

export default function Messages() {
  const [activeUser, setActiveUser] = useState(users[0]);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { from: "alex_dev", text: "Hey! Loved your code snippet 👀" },
    { from: "me", text: "Thanks! Glad it helped 😄" },
  ]);

  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages([...messages, { from: "me", text: message }]);
    setMessage("");
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-12 gap-4">
        {/* Sidebar */}
        <div className="col-span-4 border border-border rounded-lg bg-card h-[85vh] overflow-y-auto">
          <h3 className="p-4 font-semibold border-b border-border">
            Messages
          </h3>

          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => setActiveUser(user)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition ${
                activeUser.id === user.id ? "bg-secondary" : ""
              }`}
            >
              <Avvvatars value={user.username} size={40} />
              <span className="font-medium">{user.username}</span>
            </button>
          ))}
        </div>

        {/* Chat Window */}
        <div className="col-span-8 border border-border rounded-lg bg-card flex flex-col h-[85vh]">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-border">
            <Avvvatars value={activeUser.username} size={40} />
            <span className="font-semibold">{activeUser.username}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[70%] px-4 py-2 rounded-lg text-sm ${
                  msg.from === "me"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-secondary"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-border flex gap-2"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
