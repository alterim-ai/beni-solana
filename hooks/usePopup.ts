"use client";
import { useState } from "react";
export const usePopup = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState<
    "gift" | "settings" | "mint_beni" | "export_memory_done" | null
  >("mint_beni");

  const openPopup = () => {
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
  };

  return {
    isPopupOpen,
    openPopup,
    closePopup,
    popupType,
    setPopupType,
  };
};
