import { useContext } from "react";
import PopupContext from "@/contexts/PopupContext";
import { SendGift } from "./subtypes/SendGift";
import { Settings } from "./subtypes/Settings";
import { MintBeni } from "./subtypes/MintBeni";
import { ExportMemoryDone } from "./subtypes/ExportMemoryDone";

const Popup = () => {
  const { isPopupOpen, closePopup, popupType } = useContext(PopupContext)!;

  if (!isPopupOpen) {
    return null;
  }
  console.log("Popup type:", popupType);
  return (
    <div className="absolute h-full w-full z-80">
      <div
        className="absolute bg-black w-full h-full opacity-50"
        onClick={closePopup.bind(null)}
      ></div>
      <div className="absolute z-10 mx-auto my-auto left-0 right-0 top-0 bottom-0 w-fit h-fit">
        {popupType === "gift" && <SendGift />}
        {popupType === "settings" && <Settings />}
        {popupType === "mint_beni" && <MintBeni />}
        {popupType === "export_memory_done" && <ExportMemoryDone />}
      </div>
    </div>
  );
};

export default Popup;
