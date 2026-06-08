import { generateId } from './utils';

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  hasAcceptedTerms: boolean;
  createdAt: string;
}

export type TransactionType = 'fund' | 'airtime' | 'data' | 'electricity' | 'water' | 'tv' | 'waec';
export type TransactionStatus = 'pending' | 'success' | 'failed';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
  reference: string;
  details: string; // e.g. "MTN 1GB Data", "DSTV Compact"
}

export const MOCK_USERS: User[] = [
  {
    id: 'admin_1',
    fullName: 'System Admin',
    email: 'admin@credibleeasy.com',
    phone: '08000000000',
    role: 'admin',
    isEmailVerified: true,
    isPhoneVerified: true,
    hasAcceptedTerms: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_1',
    fullName: 'Test User One',
    email: 'test1@credibleeasy.com',
    phone: '08011111111',
    role: 'user',
    isEmailVerified: true,
    isPhoneVerified: true,
    hasAcceptedTerms: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_2',
    fullName: 'Test User Two',
    email: 'test2@credibleeasy.com',
    phone: '08022222222',
    role: 'user',
    isEmailVerified: true,
    isPhoneVerified: true,
    hasAcceptedTerms: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_3',
    fullName: 'Test User Three',
    email: 'test3@credibleeasy.com',
    phone: '08033333333',
    role: 'user',
    isEmailVerified: true,
    isPhoneVerified: true,
    hasAcceptedTerms: true,
    createdAt: new Date().toISOString(),
  }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: generateId(),
    userId: 'user_1',
    type: 'fund',
    amount: 50000,
    status: 'success',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    reference: 'REF-FUND-' + generateId().substring(0, 8),
    details: 'Wallet Funding via Card',
  },
  {
    id: generateId(),
    userId: 'user_1',
    type: 'airtime',
    amount: 1000,
    status: 'success',
    date: new Date(Date.now() - 86400000).toISOString(),
    reference: 'REF-AIR-' + generateId().substring(0, 8),
    details: 'MTN Airtime - 08012345678',
  }
];
