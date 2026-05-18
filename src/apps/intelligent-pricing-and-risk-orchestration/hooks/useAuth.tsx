import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface UserCredentials {
  name: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: UserCredentials | null;
  saveCredentials: (name: string, email: string, password: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserCredentials | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('policy_user_credentials');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const saveCredentials = (name: string, email: string, password: string) => {
    const credentials: UserCredentials = { name, email, password };
    setUser(credentials);
    localStorage.setItem('policy_user_credentials', JSON.stringify(credentials));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('policy_user_credentials');
  };

  return (
    <AuthContext.Provider value={{ user, saveCredentials, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
