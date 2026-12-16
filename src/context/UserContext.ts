import { createContext } from "react";
import type { IUserContext } from "../context/UserProvider";

export const UserContext = createContext<IUserContext | undefined>(undefined);
