import Web3Context from "@/contexts/Web3Context";
import PopupContext from "@/contexts/PopupContext";
import { useContext, useState } from "react";
export const ExportMemoryDone = () => {
  const web3Context = useContext(Web3Context);
  const popupContext = useContext(PopupContext);

  return (
    <div className="bg-[#000000bb] flex flex-col gap-[32px] items-center justify-center rounded-[12px] px-[40px] pt-[32px] pb-[44px]">
      <div className="flex flex-col items-center justify-center gap-[32px]">
        <div className="flex flex-col gap-[12px]">
          <div className="text-[24px] font-medium text-center">
            I've kept your memory safe
          </div>
        </div>

        <div>
          <img src="/donepic.png" className="w-[323px] cover" />
        </div>

        <button
          onClick={() => {
            popupContext?.closePopup();
          }}
          className="cursor-pointer w-[220px] h-[43px] rounded-[12px] bg-[#5820FF] hover:bg-[#4e1cd1] text-white text-[18px] font-medium mb-[12px]"
        >
          Done
        </button>
      </div>
    </div>
  );
};
