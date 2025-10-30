"use client";
import { useState } from "react";
export const useSetting = () => {
  const [leftBarMenu, setLeftBarMenu] = useState<
    "settings" | "memorycore" | "web3"
  >("settings");

  const [currentView, setCurrentView] = useState<"pip" | "split">("pip");
  const [currentBackground, setCurrentBackground] = useState<
    | "bg-[url('/bg_beach.jpg')]"
    | "bg-[url('/bg_cafe.jpg')]"
    | "bg-[url('/bg_forest.jpg')]"
  >("bg-[url('/bg_beach.jpg')]");

  const changeLeftBarMenu = (menu: "settings" | "memorycore" | "web3") => {
    setLeftBarMenu(menu);
  };

  const [removeChat, setRemoveChat] = useState(false);
  const [displayEmotion, setDisplayEmotion] = useState(true);

  return {
    leftBarMenu,
    changeLeftBarMenu,
    currentView,
    setCurrentView,
    currentBackground,
    setCurrentBackground,
    removeChat,
    setRemoveChat,
    displayEmotion,
    setDisplayEmotion,
  };
};
