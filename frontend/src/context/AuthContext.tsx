'use client'

import { createContext, useContext, useState } from "react";
import { useGetMeQuery } from "@/redux/services/auth/auth-api";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";

interface AuthContextType {
  isAuthenticated: boolean;
  user?: {
    _id: string;
    userName: string;
    email: string;
    isVerified: boolean;
  };
  authenticate: (user:{_id:string,userName:string,email:string,isVerified:boolean}) => void;
  signout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  authenticate: (user)=>{},
  signout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  console.log('inside auth provider')
  const { data, isLoading,isError,error } = useGetMeQuery();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user,setUser]=useState<{_id:string,userName:string,email:string,isVerified:boolean}>()
  const router=useRouter()

  const authenticate = (user:{_id:string,userName:string,email:string,isVerified:boolean}) => {
    setIsAuthenticated(true);
    setUser(user);
  };

  const signout = () => {
    setIsAuthenticated(false);
    setUser(undefined);
  };

  useEffect(() => {
    if (data) {
      setIsAuthenticated(true);
      setUser(data.data);
    } else {
      setIsAuthenticated(false);
      setUser(undefined);
    }
    if(isError && error){
      console.log((error as any)?.data)
      console.log('you have to log in')
      router.push('/login')
    }
  },[data,error])

  if(isError) return null
  

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, authenticate, signout }}>
      {isLoading && <div className="flex items-center justify-center w-full h-screen"><Loader size={20} className="animate-spin" color="white" /></div>}
      {!isLoading && children}
    </AuthContext.Provider>
  );

}

export const useAuth = () => useContext(AuthContext);