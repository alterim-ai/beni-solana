import {
  Edit,
  SquareArrowOutUpRight,
  SquareArrowOutDownLeft,
} from "lucide-react";
import { useContext } from "react";
import SettingsContext from "@/contexts/SettingsContext";
import Web3Context from "@/contexts/Web3Context";
import UserContext from "@/contexts/UserContext";
import PopupContext from "@/contexts/PopupContext";
import { Circle, X } from "lucide-react";

export const Settings = () => {
  const { leftBarMenu, changeLeftBarMenu } = useContext(SettingsContext)!;
  const menus = [
    {
      name: "settings",
      label: "Settings",
    },
    {
      name: "memorycore",
      label: "Memory Core",
    },
    {
      name: "web3",
      label: "Web3",
    },
  ];

  return (
    <div className="bg-[#000000bb] flex flex-row rounded-[12px] p-4 w-[800px] h-[400px]">
      <div className="w-[200px] flex flex-col gap-2 border-r-[1px] border-r-[#ffffff77]">
        {menus.map((menu) => (
          <div
            key={menu.name}
            onClick={() => {
              changeLeftBarMenu(
                menu.name as "settings" | "memorycore" | "web3"
              );
            }}
            className={`cursor-pointer ${
              leftBarMenu === menu.name ? "font-bold" : ""
            }`}
          >
            {menu.label}
          </div>
        ))}
      </div>
      <div className="w-full pl-4">
        {leftBarMenu === "settings" && <GeneralSettings />}
        {leftBarMenu === "memorycore" && <MemoryCore />}
        {leftBarMenu === "web3" && <Web3 />}
      </div>
    </div>
  );
};

const GeneralSettings = () => {
  const {
    currentView,
    setCurrentView,
    currentBackground,
    setCurrentBackground,
    removeChat,
    setRemoveChat,
    displayEmotion,
    setDisplayEmotion,
  } = useContext(SettingsContext)!;

  return (
    <div className="text-white">
      <div className="text-[20px] font-medium">Settings</div>
      <div className="flex flex-col pt-4 gap-2">
        <div className="flex flex-col gap-2">
          <div>Adjust View</div>
          <div className="flex flex-row gap-4">
            <div
              className="flex flex-row gap-2"
              onClick={() => setCurrentView("pip")}
            >
              <input type="radio" name="view" checked={currentView === "pip"} />
              <div>
                <img
                  src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/pip.png"
                  className="w-[60px]"
                />
              </div>
            </div>
            <div
              className="flex flex-row gap-2"
              onClick={() => setCurrentView("split")}
            >
              <input
                type="radio"
                name="view"
                checked={currentView === "split"}
              />
              <div>
                <img
                  src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/split.png"
                  className="w-[60px]"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div>Background</div>
          <div className="flex flex-row gap-4">
            <div
              className="flex flex-row gap-2"
              onClick={() => setCurrentBackground("bg-[url('/bg_beach.jpg')]")}
            >
              <input
                type="radio"
                name="background"
                checked={currentBackground === "bg-[url('/bg_beach.jpg')]"}
              />
              <div>
                <img
                  src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/bg_beach.jpg"
                  className="w-[100px]"
                />
              </div>
            </div>
            <div
              className="flex flex-row gap-2"
              onClick={() => setCurrentBackground("bg-[url('/bg_cafe.jpg')]")}
            >
              <input
                type="radio"
                name="background"
                checked={currentBackground === "bg-[url('/bg_cafe.jpg')]"}
              />
              <div>
                <img
                  src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/bg_cafe.jpg"
                  className="w-[100px]"
                />
              </div>
            </div>
            <div
              className="flex flex-row gap-2"
              onClick={() => setCurrentBackground("bg-[url('/bg_forest.jpg')]")}
            >
              <input
                type="radio"
                name="background"
                checked={currentBackground === "bg-[url('/bg_forest.jpg')]"}
              />
              <div>
                <img
                  src="https://alterim-beni-dev.s3.us-east-1.amazonaws.com/assets/bg_forest.jpg"
                  className="w-[100px]"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div>Hide Chat</div>
          <div className="flex flex-row gap-4">
            <div
              className="flex flex-row gap-2"
              onClick={() => setRemoveChat(!removeChat)}
            >
              <input type="radio" name="removechat" checked={removeChat} />
              <div>
                <Circle size={20} />
              </div>
            </div>
            <div
              className="flex flex-row gap-2"
              onClick={() => setRemoveChat(!removeChat)}
            >
              <input
                type="radio"
                name="removechat"
                checked={removeChat === false}
              />
              <div>
                <X size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div>Show Emotion</div>
          <div className="flex flex-row gap-4">
            <div
              className="flex flex-row gap-2"
              onClick={() => setDisplayEmotion(true)}
            >
              <input type="radio" name="showemotion" checked={displayEmotion} />
              <div>
                <Circle size={20} />
              </div>
            </div>
            <div
              className="flex flex-row gap-2"
              onClick={() => setDisplayEmotion(!displayEmotion)}
            >
              <input
                type="radio"
                name="showemotion"
                checked={displayEmotion === false}
              />
              <div>
                <X size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MemoryCore = () => {
  const userContext = useContext(UserContext)!;
  return (
    <div>
      <div className="text-[20px] font-medium">Memory Core</div>
      <div className="text-[14px]">
        Every conversation you had will be stored in Beni's Memory Core.
      </div>
      <div className="flex flex-col pt-4 gap-4">
        {userContext?.memoryCores.map((mc: any) => {
          return (
            <div className="w-full h-[80px] border-[1px] border-[#ffffff99] rounded-[20px] px-4 py-2 flex flex-col justify-center">
              <div className="flex flex-row gap-4 items-center">
                Memory Core #{mc.id}{" "}
                <button className="hidden cursor-pointer rounded-full p-1 border-[1px] border-white text-white hover:bg-white hover:text-black">
                  <Edit size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Web3 = () => {
  const web3Context = useContext(Web3Context)!;
  const userContext = useContext(UserContext)!;
  const popupContext = useContext(PopupContext)!;
  return (
    <div>
      <div className="text-[20px] font-medium">Web3</div>
      <div className="text-[14px]">
        Manage your Web3 connections and settings here.
      </div>
      <div className="flex flex-row gap-1 mt-4">
        <div>Account</div>
        <div>{web3Context?.getAddress()}</div>
      </div>
      <div className="flex flex-col gap-1 mt-4">
        <div>Export Memory Core</div>
        <div className="flex flex-col pt-1 gap-4">
          {userContext?.memoryCores.map((mc: any) => {
            return (
              <div
                onClick={async () => {
                  try {
                    //@ts-ignore
                    await web3Context?.mintNFT(true);
                    popupContext!.setPopupType("export_memory_done");
                    popupContext!.openPopup();
                  } catch (e) {
                    alert("Export fail. Please try again.");
                  }
                }}
                className="cursor-pointer hover:bg-[#ffffff33] w-full h-[80px] border-[1px] border-[#ffffff99] rounded-[20px] px-4 py-2 flex flex-col justify-center"
              >
                <div className="flex flex-row gap-4 items-center">
                  Memory Core #{mc.id}{" "}
                  <button className="hidden cursor-pointer rounded-full p-1 border-[1px] border-white text-white hover:bg-white hover:text-black">
                    <SquareArrowOutUpRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
