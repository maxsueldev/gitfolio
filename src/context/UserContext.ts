import { createContext } from "react";
import type { IUserContext } from "../interface/IUserContext";

export const UserContext = createContext<IUserContext | undefined>(undefined);
