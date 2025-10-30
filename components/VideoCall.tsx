"use client";

import { useEffect, useState, useRef, useContext } from "react";
import {
  User,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MessageSquare,
  Move,
  Volume2,
  VolumeX,
  EllipsisVertical,
} from "lucide-react";
import { ChatPanel } from "./ChatPanel";
import PopupContext from "@/contexts/PopupContext";
import SettingsContext from "@/contexts/SettingsContext";

interface VideoCallProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isVideoEnabled: boolean;
  setIsVideoEnabled: (enabled: boolean) => void;
  isAudioEnabled: boolean;
  isAISpeechEnabled?: boolean;
  setIsAISpeechEnabled?: (enabled: boolean) => void;
  onCaptureImage?: () => string | null;
  mode: "video" | "chat";
  isListening?: boolean;
  setIsListening?: (listening: boolean) => void;
  isSpeaking?: boolean;
  onStartVoice?: () => void;
  onStopVoice?: () => void;
  characterState: string;
  setCharacterState?: any;
  isSettingsOpen?: boolean;
  setIsSettingsOpen?: (open: boolean) => void;
  bgColor?: string;
  videoMode?: "pip" | "split";
  messages: any;
  onSendMessage: any;
  onClose: any;
  isAiTyping: any;
  isTutorial?: boolean;
  emotion?: string;
  tutorialCallback?: any;
}

export function VideoCall({
  videoRef,
  isVideoEnabled,
  setIsVideoEnabled,
  isAudioEnabled,
  isAISpeechEnabled,
  setIsAISpeechEnabled,
  onCaptureImage,
  mode,
  isListening,
  setIsListening,
  isSpeaking,
  onStartVoice,
  onStopVoice,
  characterState,
  setCharacterState,
  isSettingsOpen,
  setIsSettingsOpen,
  bgColor,
  videoMode,
  messages,
  onSendMessage,
  onClose,
  isAiTyping,
  isTutorial = false,
  emotion = "neutral",
  tutorialCallback,
}: VideoCallProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const recognitionRef = useRef<any>(null);

  const { openPopup, setPopupType } = useContext(PopupContext)!;
  const { changeLeftBarMenu } = useContext(SettingsContext)!;

  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    setIsChatOpen(isTutorial);
  }, [isTutorial]);

  const requestCameraAccess = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(mediaStream);
      setHasPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setHasPermission(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setHasPermission(null);
  };

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;

      stream.getVideoTracks().forEach((track) => {
        track.enabled = isVideoEnabled;
      });

      stream.getAudioTracks().forEach((track) => {
        track.enabled = isAudioEnabled;
      });
    }
  }, [stream, isVideoEnabled, isAudioEnabled, videoRef]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (onCaptureImage) {
      (window as any).captureVideoFrame = () => {
        if (videoRef.current && hasPermission && isVideoEnabled) {
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;

          if (context) {
            context.drawImage(videoRef.current, 0, 0);
            return canvas.toDataURL("image/jpeg", 0.8);
          }
        }
        return null;
      };
    }
  }, [videoRef, hasPermission, isVideoEnabled, onCaptureImage]);

  const stateMapper = {
    //idle: "/beni_waiting.mp4",
    idle: "/waiting_br.webm",
    talk1: "/clapin_br.webm",
    talk2: "/clapin_br.webm",
    talk3: "/clapin_br.webm",
    talk4: "/clapin_br.webm",
    clapmid: "/clapmid.webm",
    clapout: "/clapout.webm",
    angry: "/angry/beni_angry_in.mp4",
    reaction1: "/reaction/beni_thumbs_up.webm",
    reaction2: "/reaction/beni_dance.webm",
    reaction3: "/reaction/beni_idol.webm",
  } as any;

  useEffect(() => {
    const video = document.getElementById("main-video") as HTMLVideoElement;
    video.addEventListener("ended", () => {
      //console.log("Video ended event triggered");
      const vid = document.getElementById("main-video") as HTMLVideoElement;
      const previousState = vid.getAttribute("data-pstate");
      const state = vid.getAttribute("data-state");
      //console.log("Video ended, state:", state);
      if (state === "sulky") {
        vid.setAttribute("data-state", "sulky_idle");
        vid.setAttribute("src", "/sulky/beni_sulky_in.webm");
      } else if (state === "sulky_idle") {
        vid.setAttribute("data-state", "sulky_idle");
        vid.setAttribute("src", "/sulky/beni_sulky_mid.webm");
      } else if (state === "happy") {
        vid.setAttribute("data-state", "happy_idle");
        vid.setAttribute("src", "/happy/beni_happy_in.webm");
      } else if (state === "happy_idle") {
        vid.setAttribute("data-state", "happy_out");
        vid.setAttribute("src", "/happy/beni_happy_mid.webm");
      } else if (state === "happy_out") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", "/happy/beni_happy_out.webm");
      } else if (state === "sad") {
        vid.setAttribute("data-state", "sad_idle");
        vid.setAttribute("src", "/sad/beni_sad_in.webm");
      } else if (state === "sad_idle") {
        vid.setAttribute("data-state", "sad_out");
        vid.setAttribute("src", "/sad/beni_sad_mid.webm");
      } else if (state === "sad_out") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", "/sad/beni_sad_out.webm");
      } else if (state === "surprised") {
        vid.setAttribute("data-state", "surprised_idle");
        vid.setAttribute("src", "/surprised/beni_surprised_in.webm");
      } else if (state === "surprised_idle") {
        vid.setAttribute("data-state", "surprised_idle");
        vid.setAttribute("src", "/surprised/beni_surprised_mid.webm");
      } else if (state === "angry") {
        vid.setAttribute("data-state", "angry_idle");
        vid.setAttribute("src", "/angry/beni_angry_in.webm");
      } else if (state === "angry_idle") {
        vid.setAttribute("data-state", "angry_idle");
        vid.setAttribute("src", "/angry/beni_angry_mid.webm");
      } else if (state === "reaction1") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", stateMapper["reaction1"]);
      } else if (state === "reaction2") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", stateMapper["reaction2"]);
      } else if (state === "reaction3") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", stateMapper["reaction3"]);
      } else if (state === "idle") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", stateMapper["idle"]);
      } else if (state === "neutral") {
        vid.setAttribute("data-state", "neutral_idle");
        vid.setAttribute("src", "/talk/beni_talk_in.webm");
      } else if (state === "neutral_idle") {
        vid.setAttribute("data-state", "neutral_end");
        vid.setAttribute("src", "/talk/beni_talk_mid.webm");
      } else if (state === "neutral_end") {
        vid.setAttribute("data-state", "idle");
        vid.setAttribute("src", "/talk/beni_talk_out.webm");
      }

      console.log("vid src ", vid.getAttribute("src"));
      vid.currentTime = 0;

      //vid.play();
      setTimeout(() => {
        vid.play();
      }, 100);
    });
  }, []);

  useEffect(() => {
    console.log("Emotion changed to:", emotion);
    // neutral, happy, angry, sad, sulky, surprised
    const vid = document.getElementById("main-video") as HTMLVideoElement;
    vid.setAttribute("data-pstate", vid.getAttribute("data-state") || "");
    if (emotion === "neutral") {
      vid.setAttribute("data-state", "neutral");
    } else if (emotion === "happy") {
      vid.setAttribute("data-state", "happy");
    } else if (emotion === "angry") {
      vid.setAttribute("data-state", "angry");
    } else if (emotion === "sad") {
      vid.setAttribute("data-state", "sad");
    } else if (emotion === "sulky" || emotion === "caring") {
      vid.setAttribute("data-state", "sulky");
      //vid.setAttribute("src", stateMapper["sad"]);
    } else if (emotion === "surprised") {
      vid.setAttribute("data-state", "surprised");
    } else if (emotion === "reaction1") {
      vid.setAttribute("data-state", "reaction1");
    } else if (emotion === "reaction2") {
      vid.setAttribute("data-state", "reaction2");
    } else if (emotion === "reaction3") {
      vid.setAttribute("data-state", "reaction3");
    }
  }, [emotion]);

  return (
    <div className="h-full w-full flex flex-col p-4 gap-2">
      <div className="relative w-full h-screen flex items-center justify-center flex-col md:flex-row gap-4">
        <div
          className={`absolute inset-0 bg-[#1E1E1E] ${
            isTutorial ? "opacity-74" : "opacity-0 hidden"
          }  transition-opacity duration-7000 ease-in-out z-20`}
        ></div>

        <div
          className={`h-full rounded-[20px] relative w-full ${bgColor} rounded-lg overflow-hidden shadow-lg`}
        >
          <video
            id="main-video"
            src={stateMapper.idle}
            className="absolute z-10 h-full mx-auto left-0 right-0 object-cover"
            data-state={characterState}
            autoPlay={isTutorial ? false : true}
            muted
            preload="auto"
          ></video>

          <button
            onClick={() => {
              setPopupType("gift");
              openPopup();
            }}
            className="absolute cursor-pointer bottom-3 left-3 flex flex-row gap-2 w-fit items-center py-[6px] px-[16px] rounded-[999px] bg-[#00000077] hover:bg-[#00000099] text-white px-2 py-1 rounded text-[20px] font-medium z-10"
          >
            <div>Gift for beni</div>
            <img
              src="/gift_logo.png"
              className="w-[24px] h-[24px] rounded-full cover"
            />
          </button>

          <div className="absolute flex flex-col gap-4 cursor-pointer bottom-3 right-3 flex flex-col gap-1 w-fit items-center rounded-full text-white text-[12px] font-medium z-10">
            <img
              onClick={() => {
                changeLeftBarMenu("memorycore");
                setPopupType("settings");
                openPopup();
              }}
              src="/gift_logo.png"
              className="p-2 bg-[#00000077] hover:bg-[#00000099] w-[40px] h-[40px] rounded-full cover"
            />
            <img
              src="/beni_textlogo.png"
              className="w-[102px] h-[40px] cover"
            />
          </div>

          <div className="absolute top-3 left-3 right-3 w-fit z-10 h-[26px]">
            <div className="bg-black bg-opacity-50 text-white rounded-[999px] text-[12px] flex items-center py-[4px] px-[12px]">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isSpeaking
                      ? "bg-blue-400 animate-pulse"
                      : "bg-green-400 animate-pulse"
                  }`}
                ></div>
                <span>
                  {isListening
                    ? "Speech mode activated. You can now speak with Beni"
                    : "Listening..."}
                </span>
              </div>
            </div>
          </div>
        </div>
        {!isTutorial && (
          <div
            className={`z-30 rounded-[20px] absolute top-3 right-3 ${
              videoMode === "split"
                ? "md:relative md:w-full md:h-full md:top-0 md:right-0"
                : "md:w-[280px] md:h-[168px] md:top-3 md:right-3"
            } w-[25vw] h-[128px] bg-gray-800 rounded-lg overflow-hidden shadow-lg ${
              mode === "video" ? "flex" : "hidden"
            }`}
          >
            <button
              className="hidden absolute cursor-pointer top-[-20px] right-[-20px] z-50 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full"
              onClick={() => onClose()}
            >
              <Move size={24} className="text-white m-2" />
            </button>
            {hasPermission && (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${
                  !isVideoEnabled ? "hidden" : ""
                }`}
                style={{ transform: "scaleX(-1)" }}
              />
            )}
            <div className="py-[4px] px-[12px] rounded-[999px] hidden md:block absolute bottom-3 left-3 bg-[#00000077] text-white px-2 py-1 rounded text-[16px] font-medium z-10">
              You
            </div>
          </div>
        )}
      </div>
      {isChatOpen && (
        <div className="md:hidden min-h-[352px] flex no-shrink">
          <ChatPanel
            messages={messages}
            onSendMessage={onSendMessage}
            onClose={() => onClose(false)}
            isAiTyping={isAiTyping}
            isTutorial={isTutorial}
            tutorialCallback={tutorialCallback}
          />
        </div>
      )}
      <div className="h-[88px] md:h-[108px] rounded-[20px] border-[#ffffff33] border-[1px] bottom-3 w-full px-6 py-2 bg-[#00000033] flex flex-row items-center justify-center gap-[12px] md:gap-[28px] mx-auto left-0 right-0">
        <button
          className={`cursor-pointer p-3 rounded-full transition-colors ${
            isListening ? "bg-black bg-opacity-60" : "bg-black"
          }`}
          onClick={() => {
            if (setIsListening) setIsListening(!isListening);
          }}
        >
          {isListening ? (
            <Mic size={32} className="text-white" />
          ) : (
            <MicOff size={32} className="text-white" />
          )}
        </button>
        <button
          className={`cursor-pointer p-3 rounded-full transition-colors ${
            isVideoEnabled ? "bg-[#00000077]" : "bg-black"
          }`}
          onClick={() => {
            if (isVideoEnabled) {
              stopCamera();
            } else {
              requestCameraAccess();
            }
            setIsVideoEnabled(!isVideoEnabled);
          }}
        >
          {isVideoEnabled ? (
            <Video size={32} className="text-white" />
          ) : (
            <VideoOff size={32} className="text-white" />
          )}
        </button>
        <button
          className={`md:hidden cursor-pointer p-3 rounded-full transition-colors bg-black`}
          onClick={() => {
            if (isChatOpen) {
              setIsChatOpen(false);
            } else {
              setIsChatOpen(true);
            }
          }}
        >
          <MessageSquare size={32} className="text-white" />
        </button>
        <button
          className={`cursor-pointer p-3 rounded-full transition-colors bg-black`}
          onClick={() => {
            if (isAISpeechEnabled) {
              setIsAISpeechEnabled && setIsAISpeechEnabled(false);
            } else {
              setIsAISpeechEnabled && setIsAISpeechEnabled(true);
            }
          }}
        >
          {isAISpeechEnabled ? (
            <Volume2 size={32} className="text-white" />
          ) : (
            <VolumeX size={32} className="text-white" />
          )}
        </button>
        <button
          className={`cursor-pointer p-3 rounded-full transition-colors bg-black`}
          onClick={() => {
            changeLeftBarMenu("settings");
            setPopupType("settings");
            openPopup();
          }}
        >
          <EllipsisVertical size={32} className="text-white" />
        </button>
      </div>
    </div>
  );
}
