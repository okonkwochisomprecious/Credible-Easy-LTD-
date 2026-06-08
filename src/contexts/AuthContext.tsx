import React, { createContext, useContext, useState, useEffect } from "react";
import { User, MOCK_USERS } from "../lib/mockData";
import { generateId, sleep } from "../lib/utils";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<void>;
  register: (data: Partial<User>) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  verifyOtp: (code: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          try {
            const docRef = doc(db, "users", firebaseUser.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
              setUser({ id: firebaseUser.uid, ...docSnap.data() } as User);
            } else {
              // Handle edge case where auth exists but no firestore doc
              setUser(null);
            }
          } catch (error) {
            console.error("Error fetching user profile:", error);
            setUser(null);
          }
        } else {
          setUser(null);
        }
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      if (!password) throw new Error("Password is required");
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle setting the user
    } catch (error: any) {
      setIsLoading(false);
      throw new Error(error.message || "Invalid credentials");
    }
  };

  const register = async (data: Partial<User>) => {
    setIsLoading(true);
    try {
      if (!data.email || !data.password)
        throw new Error("Email and password are required");

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password as string,
      );
      const fsUser = userCredential.user;

      const newUser = {
        fullName: data.fullName || "",
        email: data.email,
        phone: data.phone || "",
        role: data.email === "admin@credibleeasy.com" ? "admin" : "user",
        isEmailVerified: false,
        isPhoneVerified: false,
        hasAcceptedTerms: data.hasAcceptedTerms || false,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, "users", fsUser.uid), newUser);

      // We don't set user immediately here to let onAuthStateChanged handle it or let verifyOtp do it
      // But verifyOtp is mock currently. Let's just rely on onAuthStateChanged.
    } catch (error: any) {
      setIsLoading(false);
      throw new Error(error.message || "Registration failed");
    }
  };

  const verifyOtp = async (code: string) => {
    setIsLoading(true);
    await sleep(1000);
    // In a real app we would probably verify a phone number using Firebase Phone Auth.
    // Since this asks for simple OTP we'll just mock OTP and then update firestore profile.
    if (code === "1234") {
      if (auth.currentUser) {
        try {
          // Update in firestore
          await setDoc(
            doc(db, "users", auth.currentUser.uid),
            {
              isEmailVerified: true,
              isPhoneVerified: true,
            },
            { merge: true },
          );

          // Re-fetch to update local state
          const docSnap = await getDoc(doc(db, "users", auth.currentUser.uid));
          if (docSnap.exists()) {
            setUser({ id: auth.currentUser.uid, ...docSnap.data() } as User);
          }
        } catch (error) {
          console.error("Failed to verify", error);
        }
      }
      setIsLoading(false);
    } else {
      setIsLoading(false);
      throw new Error("Invalid OTP");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, isLoading, verifyOtp }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
