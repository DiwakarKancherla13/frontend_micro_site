import { createContext, useContext, useState, ReactNode } from 'react';

interface UserData {
  fullName: string;
  email: string;
}

interface UserContextType {
  user: UserData | null;
  setUser: (user: UserData | null) => void;
  isLoggedIn: boolean;
  logout: () => void;
}

const DEFAULT_USER: UserData = { fullName: 'Candidate', email: '' };

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(DEFAULT_USER);
  const logout = () => setUser(DEFAULT_USER);
  return (
    <UserContext.Provider value={{ user, setUser, isLoggedIn: true, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};
