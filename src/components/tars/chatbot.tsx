"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Bot, Send, Loader2, User } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { chatWithTars } from "@/ai/flows/chat-with-tars";
import { astronaut } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender: "user" | "tars";
  text: string;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const userAvatar = PlaceHolderImages.find((img) => img.id === astronaut.avatarId);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await chatWithTars({ message: input });
      const tarsMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tars",
        text: result.response,
      };
      setMessages((prev) => [...prev, tarsMessage]);
    } catch (error) {
      console.error("Failed to get response from TARS:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tars",
        text: "I seem to be having some trouble communicating. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          className="h-14 w-14 rounded-full shadow-lg"
        >
          <Bot className="h-6 w-6" />
          <span className="sr-only">Open TARS Chat</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[80vh] max-h-[700px] w-[90vw] max-w-2xl flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Bot /> TARS Assistant
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="space-y-4 px-6 py-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-3",
                  message.sender === "user" && "justify-end"
                )}
              >
                {message.sender === "tars" && (
                  <Avatar className="h-8 w-8 border">
                    <div className="flex h-full w-full items-center justify-center bg-primary">
                      <Bot className="h-5 w-5 text-primary-foreground" />
                    </div>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-[75%] rounded-lg p-3 text-sm",
                    message.sender === "tars"
                      ? "bg-muted"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  <p>{message.text}</p>
                </div>
                {message.sender === "user" && (
                   <Avatar className="h-8 w-8">
                     {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt={astronaut.name} />}
                     <AvatarFallback>{astronaut.name.charAt(0)}</AvatarFallback>
                   </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8 border">
                  <div className="flex h-full w-full items-center justify-center bg-primary">
                    <Bot className="h-5 w-5 text-primary-foreground" />
                  </div>
                </Avatar>
                <div className="rounded-lg bg-muted p-3">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
             {messages.length === 0 && !isLoading && (
              <div className="text-center text-sm text-muted-foreground p-8">
                <Bot className="mx-auto h-8 w-8 mb-2"/>
                <p>Hello, Commander. How can I assist you?</p>
              </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="p-6 pt-2">
          <form onSubmit={handleSendMessage} className="flex w-full gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask TARS anything..."
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
