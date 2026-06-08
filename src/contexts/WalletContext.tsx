import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Transaction } from "../lib/mockData";
import { useAuth } from "./AuthContext";
import { db } from "../firebase";
import {
  collection,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  setDoc,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  fundWallet: (amount: number) => Promise<void>;
  performTransaction: (
    data: Omit<Transaction, "id" | "status" | "date" | "reference" | "userId">,
  ) => Promise<Transaction>;
  isLoading: boolean;
  getAllTransactions: () => Promise<Transaction[]>; // For admin
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && user.id) {
      const q = query(
        collection(db, "transactions"),
        where("userId", "==", user.id),
        orderBy("date", "desc"),
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const trans: Transaction[] = [];
          let currentBalance = 0;

          snapshot.forEach((doc) => {
            const data = doc.data();
            // Safely map timestamp to string for UI
            const dateStr = data.date?.toDate
              ? data.date.toDate().toISOString()
              : new Date().toISOString();

            trans.push({ id: doc.id, ...data, date: dateStr } as Transaction);

            if (data.status === "success") {
              if (data.type === "fund") currentBalance += data.amount;
              else currentBalance -= data.amount;
            }
          });

          setTransactions(trans);
          setBalance(currentBalance);
        },
        (error) => {
          console.error("Firestore Error in WalletProvider: ", error);
        },
      );

      return () => unsubscribe();
    } else {
      setBalance(0);
      setTransactions([]);
    }
  }, [user]);

  const generateId = () =>
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);

  const fundWallet = useCallback(
    async (amount: number) => {
      if (!user) return;
      setIsLoading(true);

      const txId = generateId();
      const newTx = {
        userId: user.id,
        type: "fund",
        amount,
        status: "success",
        date: serverTimestamp(),
        reference: "REF-FUND-" + generateId().substring(0, 8),
        details: "Wallet Funding - Sandbox Match",
      };

      try {
        await setDoc(doc(db, "transactions", txId), newTx);
      } catch (err) {
        console.error(err);
      }

      setIsLoading(false);
    },
    [user],
  );

  const performTransaction = useCallback(
    async (
      data: Omit<
        Transaction,
        "id" | "status" | "date" | "reference" | "userId"
      >,
    ) => {
      if (!user) throw new Error("Not logged in");
      if (balance < data.amount) {
        throw new Error("Insufficient funds");
      }

      setIsLoading(true);

      const txId = generateId();
      const newTx = {
        ...data,
        userId: user.id,
        status: "success",
        date: serverTimestamp(),
        reference:
          `REF-${data.type.toUpperCase()}-` + generateId().substring(0, 8),
      };

      try {
        await setDoc(doc(db, "transactions", txId), newTx);
      } catch (err) {
        console.error(err);
        setIsLoading(false);
        throw err;
      }

      setIsLoading(false);
      return {
        ...newTx,
        id: txId,
        date: new Date().toISOString(),
      } as Transaction;
    },
    [user, balance],
  );

  const getAllTransactions = useCallback(async (): Promise<Transaction[]> => {
    try {
      const qs = await getDocs(
        query(collection(db, "transactions"), orderBy("date", "desc")),
      );
      return qs.docs.map((doc) => {
        const data = doc.data();
        const dateStr = data.date?.toDate
          ? data.date.toDate().toISOString()
          : new Date().toISOString();
        return { id: doc.id, ...data, date: dateStr } as Transaction;
      });
    } catch (err) {
      console.error(err);
      return [];
    }
  }, []);

  const value = useMemo(
    () => ({
      balance,
      transactions,
      fundWallet,
      performTransaction,
      isLoading,
      getAllTransactions,
    }),
    [
      balance,
      transactions,
      fundWallet,
      performTransaction,
      isLoading,
      getAllTransactions,
    ],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};
