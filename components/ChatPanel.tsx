"use client";

import { useState, useRef, useEffect } from "react";
import { Send, X, Bot, User } from "lucide-react";
import TypeWriter from "@/components/TypeWriter";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai" | "system" | "action";
  timestamp: Date;
}

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  onClose: () => void;
  isAiTyping?: boolean;
  isTutorial?: boolean;
  tutorialCallback?: any;
}

export function ChatPanel({
  messages,
  onSendMessage,
  onClose,
  isAiTyping,
  isTutorial = false,
  tutorialCallback,
}: ChatPanelProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const tutorialFlow = [
    "Anybody there...? Can you see me...?",
    "There is someone... Can you help me?",
    "Can you type any message to me?",
    "Thank you so much! Now I have some energy.",
  ];
  const tutorialFlowAction = ["Not quite", "What can I do?"];
  useEffect(() => {
    if (isTutorial) {
      const latestMessage = messages[messages.length - 1];
      if (latestMessage && latestMessage.sender === "ai") {
        const flowIdx = tutorialFlow.indexOf(latestMessage.text);
        if (tutorialCallback) {
          tutorialCallback(flowIdx, "dp");
        }
      }
    }
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText.trim());
      setInputText("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isTutorial) {
        tutorialCallback(tutorialFlow.length - 1, "action");
      } else {
        handleSend();
      }
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-full h-full bg-black border-[#ffffff33] border-[1px] flex flex-col h-full gap-2 rounded-[20px]">
      <div className="text-white flex text-[16px] items-center h-[60px] px-[20px] border-b-[1px] border-b-[#ffffff55]">
        Chat
      </div>
      <div className="overflow-y-auto p-4 space-y-4 h-fit flex flex-col mt-auto">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.sender === "user"
                ? "justify-end"
                : message.sender === "system" || message.sender === "action"
                ? "justify-center"
                : "" + "justify-start"
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 text-[#ffffff] ${
                message.sender === "user"
                  ? "bg-[#5820FF] border-[1px] border-[#FFFFFF44] rounded-lg"
                  : message.sender === "ai"
                  ? "bg-[#FFFFFF11] border-[1px] border-[#FFFFFF44] rounded-lg"
                  : message.sender === "system"
                  ? `bg-[#FFFFFF22] border-[1px] border-[#FFFFFF44] rounded-full`
                  : "bg-[#5820FF] border-[1px] border-[#FFFFFF44] text-white rounded-full hover:brightness-90 cursor-pointer"
              }`}
            >
              {message.sender === "ai" ? (
                <p>{message.text}</p>
              ) : message.sender === "action" ? (
                <p
                  onClick={() => {
                    console.log("action clicked", message.text, isTutorial);
                    if (isTutorial) {
                      tutorialCallback(
                        tutorialFlowAction.indexOf(message.text),
                        "action"
                      );
                    }
                  }}
                  className="text-[16px] font-medium"
                >
                  {message.text}
                </p>
              ) : (
                <p className="text-[16px] font-medium">{message.text}</p>
              )}

              {message.sender === "system" || isTutorial ? null : (
                <span
                  className={`hidden text-xs mt-1 block ${
                    message.sender === "user"
                      ? "text-blue-100"
                      : "text-gray-500"
                  }`}
                >
                  {formatTime(message.timestamp)}
                </span>
              )}
            </div>
          </div>
        ))}

        {isAiTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
              <img src="/beni_profile.png" className="w-8 h-8 rounded-full" />
            </div>
            <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-gray-100">
              <div className="flex items-center gap-1">
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 ml-2">
                  Beni is looking and thinking...
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
      <div className="w-full border-t-[1px] border-t-[#ffffff55] h-[77px] bg-[#101010] flex items-center px-[16px] rounded-b-[20px]">
        <div className="flex flex-row gap-2 w-full">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Reply to beni..."
            className="flex-1 rounded-lg outline-none text-white"
          />
          <button
            onClick={() => {
              if (isTutorial) {
                tutorialCallback(tutorialFlow.length - 1, "action");
              } else {
                handleSend();
              }
            }}
            className="ml-auto h-[37px] bg-[#5820FF] rounded-[12px] flex items-center justify-center ml-auto px-4"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
