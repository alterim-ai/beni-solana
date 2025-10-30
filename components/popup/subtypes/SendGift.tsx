import Web3Context from "@/contexts/Web3Context";
import PopupContext from "@/contexts/PopupContext";
import { useContext } from "react";
export const SendGift = () => {
  const web3Context = useContext(Web3Context);
  const popupContext = useContext(PopupContext);
  const handleSendGift = async (amount: string) => {
    await web3Context?.handlePayment(amount);
    const vid = document.getElementById("main-video") as HTMLVideoElement;
    vid.setAttribute("data-state", "reaction1");
    vid.setAttribute("src", "/reaction/beni_idol.webm");
    popupContext?.closePopup();
  };
  return (
    <div className="bg-[#000000bb] flex flex-col gap-[32px] items-center justify-center rounded-[12px] px-[40px] pt-[34px] pb-[46px]">
      <div className="flex flex-col gap-[12px]">
        <div className="text-[24px] font-medium text-center">
          Send Your Heart to Beni
        </div>
        <div className="text-center text-[16px] text-[#d9d9d9]">
          Show your support with a special cheer! <br />
          Beni will react with joy!
        </div>
      </div>

      <div className="flex flex-row gap-4">
        <div
          onClick={handleSendGift.bind(null, "0.01")}
          className="cursor-pointer w-[84px]"
        >
          <img
            src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/greenheart.png"
            className="w-[84px] h-[84px] rounded-full cover"
          />
          <div className="text-[12px] text-center">Small Heart</div>
          <div className="text-[18px] text-center">0.01 SOL</div>
        </div>
        <div
          onClick={handleSendGift.bind(null, "0.05")}
          className="cursor-pointer w-[84px]"
        >
          <img
            src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/redheart.png"
            className="w-[84px] h-[84px] rounded-full cover"
          />
          <div className="text-[12px] text-center">Big Heart</div>
          <div className="text-[18px] text-center">0.05 SOL</div>
        </div>
        <div
          onClick={handleSendGift.bind(null, "0.1")}
          className="cursor-pointer w-[84px]"
        >
          <img
            src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/gift_logo.png"
            className="w-[84px] h-[84px] rounded-full cover"
          />
          <div className="text-[12px] text-center relative whitespace-nowrap mr-5">
            Overflowing Heart
          </div>
          <div className="text-[18px] text-center w-full">0.1 SOL</div>
        </div>
      </div>
    </div>
  );
};
