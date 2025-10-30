import { useUser } from "@/hooks/useUser";
import { createContext } from "react";
type UserContextType = ReturnType<typeof useUser>;

const UserContext = createContext<UserContextType | undefined>(undefined);
export default UserContext;
