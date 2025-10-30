import { useWeb3 } from "@/hooks/useWeb3";
import { createContext } from "react";
type Web3ContextType = ReturnType<typeof useWeb3>;

const Web3Context = createContext<Web3ContextType | undefined>(undefined);
export default Web3Context;
