import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, MessageCircle, Send, Users } from "lucide-react";
import { useState } from "react";

interface Group {
  id: string;
  name: string;
  condition: string;
  members: number;
  description: string;
  emoji: string;
  joined: boolean;
}

interface ChatMessage {
  id: string;
  author: string;
  text: string;
  timestamp: Date;
  isMe: boolean;
}

const INITIAL_GROUPS: Group[] = [
  {
    id: "diabetes",
    name: "Diabetes Warriors",
    condition: "Type 2 Diabetes",
    members: 2847,
    description:
      "Managing blood sugar together with tips, recipes, and daily encouragement.",
    emoji: "🩸",
    joined: false,
  },
  {
    id: "hypertension",
    name: "BP Balancers",
    condition: "Hypertension",
    members: 1923,
    description:
      "Share lifestyle changes, monitor progress, and stay heart-healthy.",
    emoji: "❤️",
    joined: true,
  },
  {
    id: "heart",
    name: "Heart Health Hub",
    condition: "Heart Health",
    members: 1456,
    description:
      "Cardiac patients supporting each other through recovery and prevention.",
    emoji: "💓",
    joined: false,
  },
  {
    id: "mental",
    name: "Mind & Mood",
    condition: "Mental Wellness",
    members: 3201,
    description:
      "Safe space for mental health conversations, coping strategies, and positivity.",
    emoji: "🧠",
    joined: true,
  },
  {
    id: "nutrition",
    name: "Nutrition Navigators",
    condition: "Diet & Nutrition",
    members: 2105,
    description:
      "Healthy eating goals, recipe sharing, and macro tracking support.",
    emoji: "🥗",
    joined: false,
  },
];

const SEED_MESSAGES: Record<string, ChatMessage[]> = {
  hypertension: [
    {
      id: "1",
      author: "Dr. Priya",
      text: "Remember: reduce sodium intake to < 1500mg/day for BP control. Small changes make a big difference!",
      timestamp: new Date(Date.now() - 3600000 * 2),
      isMe: false,
    },
    {
      id: "2",
      author: "Rajesh K.",
      text: "Started daily walks last week, my reading dropped to 128/82 today! 🎉",
      timestamp: new Date(Date.now() - 3600000),
      isMe: false,
    },
    {
      id: "3",
      author: "Sunita M.",
      text: "That's wonderful, Rajesh! Exercise truly helps. I've been doing yoga too.",
      timestamp: new Date(Date.now() - 1800000),
      isMe: false,
    },
  ],
  mental: [
    {
      id: "1",
      author: "Counselor Aarti",
      text: "Daily reminder: It's okay to not be okay. Reach out if you need support. 💙",
      timestamp: new Date(Date.now() - 7200000),
      isMe: false,
    },
    {
      id: "2",
      author: "Ankit D.",
      text: "The breathing exercises in this app have helped my anxiety so much!",
      timestamp: new Date(Date.now() - 3600000),
      isMe: false,
    },
    {
      id: "3",
      author: "Meena S.",
      text: "Journaling daily has been a game-changer for me. Highly recommend.",
      timestamp: new Date(Date.now() - 900000),
      isMe: false,
    },
  ],
};

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export function SupportGroups() {
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [messages, setMessages] =
    useState<Record<string, ChatMessage[]>>(SEED_MESSAGES);
  const [chatInput, setChatInput] = useState("");

  const toggleJoin = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, joined: !g.joined } : g)),
    );
  };

  const sendMessage = () => {
    if (!chatInput.trim() || !activeGroup) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      author: "You",
      text: chatInput.trim(),
      timestamp: new Date(),
      isMe: true,
    };
    setMessages((prev) => ({
      ...prev,
      [activeGroup.id]: [...(prev[activeGroup.id] ?? []), newMsg],
    }));
    setChatInput("");
  };

  if (activeGroup) {
    const groupMessages = messages[activeGroup.id] ?? [];
    return (
      <div className="flex flex-col h-[calc(100vh-180px)] animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setActiveGroup(null)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeGroup.emoji}</span>
            <div>
              <h2 className="text-base font-display font-bold text-foreground">
                {activeGroup.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {activeGroup.members.toLocaleString()} members
              </p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 pr-2 mb-3">
          <div className="space-y-3">
            {groupMessages.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">
                No messages yet. Say hello!
              </p>
            )}
            {groupMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.isMe ? "justify-end" : "justify-start"}`}
              >
                {!msg.isMe && (
                  <Avatar className="h-7 w-7 flex-shrink-0">
                    <AvatarFallback className="text-xs">
                      {msg.author[0]}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-[75%] ${msg.isMe ? "items-end" : "items-start"} flex flex-col gap-0.5`}
                >
                  {!msg.isMe && (
                    <span className="text-xs text-muted-foreground ml-1">
                      {msg.author}
                    </span>
                  )}
                  <div
                    className={`rounded-2xl px-3 py-2 text-sm ${msg.isMe ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"}`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-muted-foreground mx-1">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="flex gap-2">
          <Input
            placeholder="Type a message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1"
            data-ocid="support.chat.input"
          />
          <Button
            size="icon"
            onClick={sendMessage}
            data-ocid="support.chat.submit_button"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-display font-bold text-foreground">
          Support Groups
        </h2>
        <p className="text-sm text-muted-foreground">
          Connect with others on similar health journeys
        </p>
      </div>

      <div className="space-y-3">
        {groups.map((group, idx) => (
          <Card
            key={group.id}
            className="border"
            data-ocid={`support.item.${idx + 1}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="text-2xl flex-shrink-0 mt-0.5">
                  {group.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm text-foreground">
                        {group.name}
                      </h3>
                      <Badge variant="secondary" className="text-xs mt-0.5">
                        {group.condition}
                      </Badge>
                    </div>
                    <Button
                      size="sm"
                      variant={group.joined ? "outline" : "default"}
                      className="text-xs h-7 px-2.5 flex-shrink-0"
                      onClick={() => toggleJoin(group.id)}
                      data-ocid={`support.join.toggle.${idx + 1}`}
                    >
                      {group.joined ? "Joined ✓" : "Join"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {group.description}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {group.members.toLocaleString()} members
                    </div>
                    {group.joined && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-primary"
                        onClick={() => setActiveGroup(group)}
                        data-ocid={`support.chat.button.${idx + 1}`}
                      >
                        <MessageCircle className="h-3.5 w-3.5 mr-1" />
                        Chat
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
