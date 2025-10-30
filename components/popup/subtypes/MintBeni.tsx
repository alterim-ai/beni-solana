import Web3Context from "@/contexts/Web3Context";
import PopupContext from "@/contexts/PopupContext";
import UserContext from "@/contexts/UserContext";
import { useContext, useState } from "react";
export const MintBeni = () => {
  const web3Context = useContext(Web3Context);
  const popupContext = useContext(PopupContext);
  const userContext = useContext(UserContext);
  console.log(userContext?.user);

  const [mintComplete, setMintComplete] = useState(false);
  const handleMint = async () => {
    try {
      //@ts-ignore
      await web3Context.mintNFT()!;
      setMintComplete(true);
    } catch (e) {}
  };
  return (
    <div className="bg-[#000000bb] flex flex-col gap-[32px] items-center justify-center rounded-[12px] px-[40px] pt-[32px] pb-[44px]">
      {!mintComplete && (
        <div className="flex flex-col items-center justify-center gap-[32px]">
          <div className="flex flex-col gap-[12px]">
            <div className="text-[24px] font-medium text-center">
              Generate your unique Beni ID
            </div>
            <div className="text-center text-[16px] text-[#d9d9d9]">
              Mark your connection with a unique Beni ID,
              <br /> your one and only link that stays with you, wherever Beni
              goes.
            </div>
          </div>

          <div>
            <img src="/beni_nft_profile.png" className="w-[351px] cover" />
          </div>

          <button
            onClick={() => {
              handleMint();
            }}
            className="cursor-pointer w-[220px] h-[43px] rounded-[12px] bg-[#5820FF] hover:bg-[#4e1cd1] text-white text-[18px] font-medium mb-[12px]"
          >
            Start
          </button>
        </div>
      )}
      {mintComplete && (
        <div className="flex flex-col items-center justify-center gap-[32px]">
          <div className="flex flex-col gap-[12px]">
            <div className="text-[24px] font-medium text-center">
              Beni #{userContext?.user?.id} belongs to you now
            </div>
            <div className="text-center text-[16px] text-[#d9d9d9]">
              Your journey together has been
              <br /> eternally recorded
            </div>
          </div>

          <div>
            <img src="/beni_nft_profile.png" className="w-[351px] cover" />
          </div>

          <button
            onClick={() => {
              popupContext?.closePopup();
            }}
            className="cursor-pointer w-[220px] h-[43px] rounded-[12px] bg-[#5820FF] hover:bg-[#4e1cd1] text-white text-[18px] font-medium mb-[12px]"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
