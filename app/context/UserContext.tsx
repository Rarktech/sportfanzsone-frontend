"use client";

import { createContext, useState, useContext, ReactNode } from "react";
import { User } from "@/types";

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoadingUser: boolean;
  setIsLoadingUser: (loading: boolean) => void;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  isLoadingUser: true,
  setIsLoadingUser: () => {},
});

export const UserProvider = ({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: User | null;
}) => {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  return (
    <UserContext.Provider value={{ user, setUser, isLoadingUser, setIsLoadingUser }}>
      {children}
    </UserContext.Provider>
  );
};
