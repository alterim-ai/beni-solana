import { usePopup } from "@/hooks/usePopup";
import { createContext } from "react";
type PopupContextType = ReturnType<typeof usePopup>;

const PopupContext = createContext<PopupContextType | undefined>(undefined);
export default PopupContext;
