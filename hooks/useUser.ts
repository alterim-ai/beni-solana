import { useEffect, useState } from "react";
import { getCookieValue } from "@/utils/cookie";

export const useUser = () => {
  const [user, setUser] = useState<any>(null);
  const [memoryCores, setMemoryCores] = useState<any>([]);
  const [messages, setMessages] = useState<any>([]);
  useEffect(() => {
    const token = getCookieValue("beni_auth_token");
    fetch("/api/memorycore/list", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        if (data.success) {
          setMemoryCores(data.memoryCores);
          fetch(
            "/api/memorycore/messages?memorycoreid=" + data.memoryCores[0]?.id,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          )
            .then((res) => res.json())
            .then((data) => {
              console.log(data);
              if (data.success) {
                setMessages(data.messages);
              }
            });
        }
      });

    fetch("/api/auth/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        if (data.success) {
          setUser(data.user);
        }
      });
  }, []);

  const messagesToString = (
    msgs: Array<{
      id: number;
      text: string;
      sender: "user" | "ai" | "system";
      timestamp: Date;
    }>
  ) => {
    return msgs
      .map(
        (msg) => `${msg.timestamp.toISOString()} [${msg.sender}]: ${msg.text}`
      )
      .join("\n");
  };

  const sendMessage = async (
    text: string,
    messages: Array<{
      id: number;
      text: string;
      sender: "user" | "ai" | "system";
      timestamp: Date;
    }>,
    capturedImage?: any
  ) => {
    const token = getCookieValue("beni_auth_token");
    const response = await fetch("/api/analyze-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        image: capturedImage,
        message: text,
        log: messagesToString(messages),
        memorycore: memoryCores[0]?.id!,
      }),
    });
    return response;
  };
  return {
    user,
    memoryCores,
    sendMessage,
    messages,
  };
};
