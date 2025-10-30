"use client";

import { useState, useRef, useEffect, useContext } from "react";
import { VideoCall } from "@/components/VideoCall";
import { ChatPanel } from "@/components/ChatPanel";
import { ElevenLabsClient, play } from "@elevenlabs/elevenlabs-js";
import { Menu, Mic, Video, Settings, ChevronDown, X } from "lucide-react";
import { usePrivy } from "@privy-io/react-auth";
import { useWallets } from "@privy-io/react-auth";
import Popup from "@/components/popup/Popup";
import SettingsContext from "@/contexts/SettingsContext";
import { useRouter } from "next/navigation";
//import { useWeb3 } from "@/hooks/useWeb3";

const eleven = "sk_7f5e8084d2db18972d09d137bdbd7c01432e039570a26a07";

export default function Home() {
  const router = useRouter();
  const { currentView } = useContext(SettingsContext)!;
  //const { connect, disconnect, getAddress } = useWeb3();
  //console.log(getAddress());

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<
    Array<{
      id: number;
      text: string;
      sender: "user" | "ai" | "system" | "action";
      timestamp: Date;
    }>
  >([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const makeVideoAvailable = (value: boolean) => {
    const systemMessage = {
      id: Date.now(),
      text: value ? `Beni can see you` : `Beni can no longer see you`,
      sender: "system" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, systemMessage]);
    setIsVideoEnabled(value);
  };
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const makeListeningAvailable = (value: boolean) => {
    const systemMessage = {
      id: Date.now(),
      text: value ? `Beni can hear you` : `Beni can no longer hear you`,
      sender: "system" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, systemMessage]);
    setIsListening(value);
  };
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const { ready, connectWallet } = usePrivy();
  const { wallets } = useWallets();
  const [isAISpeechEnabled, setIsAISpeechEnabled] = useState(true);
  const makeAISpeechAvailable = (value: boolean) => {
    const systemMessage = {
      id: Date.now(),
      text: value ? `Beni starts speaking` : `Beni is now silent`,
      sender: "system" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, systemMessage]);
    setIsAISpeechEnabled(value);
  };
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);

  const [bgColor, setBgColor] = useState("bg-[url('/bg_beach.jpg')]");

  const [isTutorial, setIsTutorial] = useState(true);

  const tutorialFlow = [
    "Anybody there...? Can you see me...?",
    "There is someone... Can you help me?",
    "Can you type any message to me?",
    "Thank you so much! Now I have some energy.",
  ];
  const tutorialFlowAction = ["Not quite", "What can I do?"];

  const sendTutorialAction = (text: string) => {
    const tutorialMessage = {
      id: Date.now(),
      text,
      sender: "action" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => {
      if (prev.find((m) => m.text === tutorialMessage.text)) return prev;
      return [...prev, tutorialMessage];
    });
  };
  const sendTutorialMessage = (text: string) => {
    const tutorialMessage = {
      id: Date.now(),
      text,
      sender: "ai" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, tutorialMessage]);
  };
  const sendTutorialSystemMessage = (text: string) => {
    const tutorialMessage = {
      id: Date.now(),
      text,
      sender: "system" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, tutorialMessage]);
  };
  const tutorialCallback = (flowIdx: number, type: string) => {
    if (type === "dp") {
      tutorialFlowAction[flowIdx] &&
        sendTutorialAction(tutorialFlowAction[flowIdx]);
    } else if (type === "action") {
      const nextIdx = flowIdx + 1;
      console.log("tutorial nextIdx", nextIdx);
      if (nextIdx === tutorialFlow.length) {
        sendTutorialMessage("Thank you so much! Now I have some energy.");
        setIsTutorial(false);
        return;
      }
      sendTutorialMessage(tutorialFlow[nextIdx]);
      if (nextIdx === 2) {
        sendTutorialSystemMessage("Type any message and send");
      }
    }
  };

  useEffect(() => {
    sendTutorialMessage(tutorialFlow[0]);
  }, []);

  const elevenlabs = new ElevenLabsClient({
    apiKey: eleven, // Defaults to process.env.ELEVENLABS_API_KEY
  });

  const toggleSettings = () => setIsSettingsOpen(!isSettingsOpen);

  const [characterState, setCharacterState] = useState<string>("idle");

  useEffect(() => {
    if (typeof window !== "undefined" && isListening) {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          const last = event.results.length - 1;
          const transcript = event.results[last][0].transcript;

          if (event.results[last].isFinal) {
            sendMessage(transcript);
            recognitionRef.current.stop();
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          recognition.start();
          //setCommandFeedback("❌ Voice recognition error");
        };

        recognitionRef.current = recognition;
        recognition.start();
      }
    } else {
      console.log("voice off");
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  async function playStreamAsBlob(
    readableStream: any,
    mimeType = "audio/mpeg"
  ) {
    // Collect all chunks
    const chunks = [];
    const reader = readableStream.getReader();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    // Create blob and play
    const blob = new Blob(chunks, { type: mimeType });
    const audio = new Audio();
    audio.src = URL.createObjectURL(blob);

    // Clean up object URL when done
    audio.addEventListener("ended", () => {
      URL.revokeObjectURL(audio.src);
    });

    // get length of audio in seconds
    audio.onloadedmetadata = () => {
      audio.play();
      setTimeout(() => setIsListening(true), audio.duration + 4000);
    };

    setIsListening(false);
    //await audio.play();
    //return audio;
  }

  const [voiceId, setVoiceId] = useState("JVVJ6VsnUPJAdfGmEBGP");

  const speakText = async (text: string) => {
    if (!isAISpeechEnabled) {
      //setTimeout(() => setCharacterState("idle"), 5000);
      return;
    }
    const audio = await elevenlabs.textToSpeech.convert(
      voiceId, // voice_id
      {
        text,
        modelId: "eleven_multilingual_v2",
        outputFormat: "mp3_44100_128", // output_format
      }
    );

    await playStreamAsBlob(audio);
  };

  const [systemPrompt, setSystemPrompt] = useState("");
  const [basePrompt, setBasePrompt] = useState("");

  const [mode, setMode] = useState<"video" | "chat">("video");

  const messagesToString = (
    msgs: Array<{
      id: number;
      text: string;
      sender: "user" | "ai" | "system" | "action";
      timestamp: Date;
    }>
  ) => {
    return msgs
      .map(
        (msg) => `${msg.timestamp.toISOString()} [${msg.sender}]: ${msg.text}`
      )
      .join("\n");
  };

  const sendMessage = async (text: string) => {
    const userMessage = {
      id: Date.now(),
      text,
      sender: "user" as const,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsAiTyping(true);

    try {
      const capturedImage = (window as any).captureVideoFrame?.();

      if (mode === "video" && isVideoEnabled && !capturedImage) {
        const fallbackResponses = [
          "I'd love to see you! Turn on your camera so I can better understand what you're saying.",
          "That sounds interesting! Enable your video so I can get the full picture of our conversation.",
          "I'm listening, but I'd understand better if I could see you. Consider turning on your camera!",
        ];

        const aiMessage = {
          id: Date.now() + 1,
          text: fallbackResponses[
            Math.floor(Math.random() * fallbackResponses.length)
          ],
          sender: "ai" as const,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        const response = await fetch("/api/analyze-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: capturedImage,
            message: text,
            log: messagesToString(messages),
            systemprompt: systemPrompt,
            config: basePrompt,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const aiMessage = {
            id: Date.now() + 1,
            text: data.response,
            sender: "ai" as const,
            timestamp: new Date(),
          };
          // Speak the AI response if in video mode
          await speakText(data.response);
          setMessages((prev) => [...prev, aiMessage]);

          const rand = Math.random();
          if (rand < 0.25) setCharacterState("talk1");
          else if (rand < 0.5) setCharacterState("talk2");
          else if (rand < 0.75) setCharacterState("talk3");
          else setCharacterState("talk4");

          console.log("Setting character state to talking:", rand);
        } else {
          throw new Error("Failed to get AI response");
        }
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble processing your message right now. Please try again!",
        sender: "ai" as const,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsAiTyping(false);
    }
  };

  useEffect(() => {
    if (!isTutorial) {
      setTimeout(() => {
        router.push("/beni");
      }, 7000);
    }
  }, [isTutorial]);

  return (
    <>
      <div className="bg-cover bg-black flex flex-row h-screen w-full">
        <div className="flex flex-col md:flex-row w-full">
          <div className="relative w-full h-full flex flex-col">
            <div
              className={`hidden md:absolute inset-0 bg-[#1E1E1E] ${
                isTutorial ? "opacity-74" : "opacity-0"
              }  transition-opacity duration-7000 ease-in-out z-20`}
            ></div>
            <VideoCall
              videoRef={videoRef}
              isVideoEnabled={isVideoEnabled}
              setIsVideoEnabled={makeVideoAvailable}
              isAudioEnabled={isAudioEnabled}
              isAISpeechEnabled={isAISpeechEnabled}
              setIsAISpeechEnabled={makeAISpeechAvailable}
              onCaptureImage={() => (window as any).captureVideoFrame?.()}
              mode={mode}
              isListening={isListening}
              setIsListening={makeListeningAvailable}
              isSpeaking={isSpeaking}
              onStartVoice={() => {}}
              onStopVoice={stopVoiceRecognition}
              characterState={characterState}
              setCharacterState={setCharacterState}
              isSettingsOpen={isSettingsOpen}
              setIsSettingsOpen={setIsSettingsOpen}
              bgColor={bgColor}
              videoMode={currentView}
              messages={messages}
              onSendMessage={sendMessage}
              onClose={() => setIsChatOpen(false)}
              isAiTyping={isAiTyping}
              isTutorial={isTutorial}
              tutorialCallback={tutorialCallback}
            />
          </div>
          <div className="hidden md:flex ml-auto flex-col w-full md:w-[40%] mt-auto h-full px-2 gap-2 py-4">
            <div className="block h-full">
              <ChatPanel
                messages={messages}
                onSendMessage={sendMessage}
                onClose={() => setIsChatOpen(false)}
                isAiTyping={isAiTyping}
                isTutorial={isTutorial}
                tutorialCallback={tutorialCallback}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
