import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, Bot, Send, Stethoscope, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
}

function getAriaResponse(input: string): string {
  const lower = input.toLowerCase();

  if (
    lower.includes("headache") ||
    lower.includes("head pain") ||
    lower.includes("migraine")
  ) {
    return "For headaches, try resting in a quiet, dark room and staying hydrated. Take OTC pain relief if needed. If it's severe, sudden, or accompanied by fever/vision changes, see a doctor promptly. 💧";
  }
  if (
    lower.includes("fever") ||
    lower.includes("temperature") ||
    lower.includes("hot")
  ) {
    return "If you have a fever, check your temperature with a thermometer. Stay hydrated and rest. For adults, temperatures above 103°F (39.4°C) warrant medical attention. Children with fever should be seen by a doctor sooner. 🌡️";
  }
  if (
    lower.includes("medication") ||
    lower.includes("medicine") ||
    lower.includes("pill") ||
    lower.includes("drug")
  ) {
    return "For your medications, the Medications section has your full schedule. Always take medications as prescribed. Never stop or change doses without consulting your doctor. 💊";
  }
  if (
    lower.includes("exercise") ||
    lower.includes("workout") ||
    lower.includes("gym") ||
    lower.includes("fitness")
  ) {
    return "Great that you're thinking about fitness! The Fitness Tracker helps you log daily steps. Aim for 150 minutes of moderate activity per week. Even short walks make a big difference! 🏃";
  }
  if (
    lower.includes("diet") ||
    lower.includes("food") ||
    lower.includes("eat") ||
    lower.includes("nutrition") ||
    lower.includes("calories")
  ) {
    return "A balanced diet is key to good health! The Diet & Nutrition section helps track your meals. Aim for plenty of vegetables, lean proteins, and whole grains. Limit processed foods and sugary drinks. 🥗";
  }
  if (
    lower.includes("sleep") ||
    lower.includes("insomnia") ||
    lower.includes("tired")
  ) {
    return "Good sleep is essential for health. Aim for 7-9 hours nightly. Keep a consistent schedule, avoid screens before bed, and keep your bedroom cool and dark. If insomnia persists, consult a doctor. 😴";
  }
  if (
    lower.includes("stress") ||
    lower.includes("anxiety") ||
    lower.includes("worried") ||
    lower.includes("mental")
  ) {
    return "Managing stress is crucial! The Mental Health section has breathing exercises and mood tracking. Deep breathing, meditation, and regular exercise all help. Don't hesitate to speak with a mental health professional. 🧠";
  }
  if (
    lower.includes("blood pressure") ||
    lower.includes("hypertension") ||
    lower.includes("bp")
  ) {
    return "Blood pressure management is important! Reduce sodium, maintain a healthy weight, exercise regularly, and limit alcohol. Regular monitoring is key. Your doctor can help set target ranges. ❤️";
  }
  if (
    lower.includes("diabetes") ||
    lower.includes("blood sugar") ||
    lower.includes("glucose")
  ) {
    return "For diabetes management, monitor blood sugar regularly, follow your meal plan, take medications as prescribed, and stay active. The Support Groups section has a Diabetes Warriors group with helpful community support! 🩸";
  }
  if (
    lower.includes("emergency") ||
    lower.includes("sos") ||
    lower.includes("urgent") ||
    lower.includes("help")
  ) {
    return "If this is a medical emergency, please call your local emergency number (112 in India, 911 in the US) immediately! The Emergency section has your SOS button for quick contact with your emergency contacts. 🚨";
  }
  if (
    lower.includes("water") ||
    lower.includes("hydration") ||
    lower.includes("drink")
  ) {
    return "Staying hydrated is vital! Aim for 8 glasses (about 2 liters) of water daily. More if you exercise or it's hot. Track your water intake in the Dashboard! 💧";
  }
  if (
    lower.includes("hello") ||
    lower.includes("hi") ||
    lower.includes("hey")
  ) {
    return "Hello! I'm Dr. Aria, your personal health assistant. I can answer health questions, give wellness tips, and help you navigate HealthConnect. Remember: always consult a real doctor for medical advice! 👋";
  }

  return "I'm Dr. Aria, your AI health assistant. I can provide general wellness information on topics like medications, fitness, nutrition, mental health, and more. For specific medical advice, please consult a qualified healthcare professional. 🩺";
}

export function DrAria() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I'm Dr. Aria, your AI health companion. Ask me about wellness, medications, fitness, or any health questions. Remember: I'm not a substitute for real medical advice! 💙",
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message or open change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input.trim(),
    };
    const ariaMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      text: getAriaResponse(input.trim()),
    };
    setMessages((prev) => [...prev, userMsg, ariaMsg]);
    setInput("");
  };

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-20 right-4 z-40 md:bottom-6">
        <div className="relative">
          {!isOpen && (
            <span className="absolute inset-0 rounded-full bg-primary animate-pulse-ring opacity-40" />
          )}
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg shadow-primary/30 relative z-10"
            onClick={() => setIsOpen((prev) => !prev)}
            data-ocid="aria.open_modal_button"
            aria-label="Open Dr. Aria AI assistant"
          >
            {isOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Stethoscope className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-36 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm md:bottom-24 md:right-6 animate-slide-in-up">
          <div
            className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{ height: "420px" }}
          >
            {/* Header */}
            <div className="bg-primary px-4 py-3 flex items-center gap-3">
              <div className="p-1.5 bg-primary-foreground/20 rounded-full">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-primary-foreground">
                  Dr. Aria
                </p>
                <p className="text-[10px] text-primary-foreground/70">
                  AI Health Assistant
                </p>
              </div>
              <Badge
                variant="outline"
                className="text-[9px] border-primary-foreground/30 text-primary-foreground/80 bg-primary-foreground/10"
              >
                AI
              </Badge>
            </div>

            {/* Disclaimer */}
            <div className="px-3 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/30">
              <div className="flex items-start gap-1.5">
                <AlertCircle className="h-3 w-3 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed">
                  Dr. Aria is an AI assistant and not a substitute for
                  professional medical advice.
                </p>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-3 py-2">
              <div className="space-y-3" ref={scrollRef}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Stethoscope className="h-3 w-3 text-primary" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-muted text-foreground rounded-tl-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="px-3 py-3 border-t border-border flex gap-2">
              <Input
                placeholder="Ask Dr. Aria..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                className="flex-1 h-9 text-xs"
                data-ocid="aria.chat.input"
              />
              <Button
                size="icon"
                className="h-9 w-9 flex-shrink-0"
                onClick={sendMessage}
                data-ocid="aria.chat.submit_button"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
