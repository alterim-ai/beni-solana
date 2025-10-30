import { useSetting } from "@/hooks/useSetting";
import { createContext } from "react";
type SettingsContextType = ReturnType<typeof useSetting>;

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);
export default SettingsContext;
