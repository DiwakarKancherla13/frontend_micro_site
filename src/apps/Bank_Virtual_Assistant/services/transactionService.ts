/**
 * Transaction data service - simulates loading from Excel
 */

export interface Transaction {
  transaction_id: string;
  customer_id: string;
  merchant_name: string;
  merchant_category: string;
  amount: number;
  currency: string;
  transaction_date: string;
  transaction_ip: string;
  transaction_location: string;
  billing_address_ip: string;
  delivery_address?: string;
  decline_code: number;
  decline_reason: string;
  card_present: boolean;
  device_fingerprint: string;
  transaction_type: string;
  account_balance?: number;
  incorrect_field?: string;
  login_ip?: string;
  login_time?: string;
  merchant_blocked?: number;
  blocked_by?: string;
}

// Mock data from 02_Transactions.xlsx
const mockTransactions: Transaction[] = [
  {
    transaction_id: "TXN001",
    customer_id: "CUST001",
    merchant_name: "Luxury Electronics Store",
    merchant_category: "Electronics",
    amount: 2499.99,
    currency: "GBP",
    transaction_date: "2026-01-14T14:30:00Z",
    transaction_ip: "185.220.101.50",
    transaction_location: "Romania",
    billing_address_ip: "82.45.123.100",
    delivery_address: "123 Main St, London, UK",
    decline_code: 93,
    decline_reason: "",
    card_present: false,
    device_fingerprint: "unknown_device_XYZ789",
    transaction_type: "card_not_present",
    account_balance: undefined,
  },
  {
    transaction_id: "TXN002",
    customer_id: "CUST001",
    merchant_name: "Netflix",
    merchant_category: "Streaming Services",
    amount: 15.99,
    currency: "GBP",
    transaction_date: "2026-01-13T09:15:00Z",
    transaction_ip: "86.134.56.78",
    transaction_location: "Manchester, UK",
    billing_address_ip: "86.134.56.78",
    decline_code: 58,
    decline_reason: "",
    card_present: false,
    device_fingerprint: "device_ABC123",
    transaction_type: "recurring_payment",
    account_balance: 12.5,
  },
  {
    transaction_id: "TXN003",
    customer_id: "CUST001",
    merchant_name: "Amazon UK",
    merchant_category: "Online Retail",
    amount: 89.99,
    currency: "GBP",
    transaction_date: "2026-01-12T11:45:00Z",
    transaction_ip: "92.40.211.45",
    transaction_location: "Birmingham, UK",
    billing_address_ip: "92.40.211.45",
    delivery_address: "45 Oak Avenue, Birmingham, UK",
    decline_code: 91,
    decline_reason: "",
    card_present: false,
    device_fingerprint: "device_DEF456",
    transaction_type: "online_purchase",
    incorrect_field: "cvv",
  },
  {
    transaction_id: "TXN004",
    customer_id: "CUST001",
    merchant_name: "Foreign Gaming Site",
    merchant_category: "Online Gaming",
    amount: 500.00,
    currency: "GBP",
    transaction_date: "2026-01-11T03:22:00Z",
    transaction_ip: "103.45.78.92",
    transaction_location: "Singapore",
    billing_address_ip: "81.152.74.23",
    decline_code: 24,
    decline_reason: "",
    card_present: false,
    device_fingerprint: "unknown_device_GHI789",
    transaction_type: "online_gaming",
    login_ip: "81.152.74.23",
    login_time: "2026-01-02T02:30:00Z",
  },
  {
    transaction_id: "TXN005",
    customer_id: "CUST001",
    merchant_name: "Gym Membership Pro",
    merchant_category: "Fitness",
    amount: 45.00,
    currency: "GBP",
    transaction_date: "2026-01-10T06:00:00Z",
    transaction_ip: "90.255.88.12",
    transaction_location: "Leeds, UK",
    billing_address_ip: "90.255.88.12",
    decline_code: 59,
    decline_reason: "",
    card_present: false,
    device_fingerprint: "device_JKL012",
    transaction_type: "recurring_payment",
    merchant_blocked: 1.0,
  },
  {
    transaction_id: "TXN006",
    customer_id: "CUST001",
    merchant_name: "Tesco",
    merchant_category: "Groceries",
    amount: 45.23,
    currency: "GBP",
    transaction_date: "2026-01-09T10:30:00Z",
    transaction_ip: "82.45.123.100",
    transaction_location: "London, UK",
    billing_address_ip: "82.45.123.100",
    decline_code: 0,
    decline_reason: "",
    card_present: true,
    device_fingerprint: "device_ABC123",
    transaction_type: "pos_purchase",
    account_balance: 1450.50,
  },
  {
    transaction_id: "TXN007",
    customer_id: "CUST001",
    merchant_name: "Shell Petrol",
    merchant_category: "Fuel",
    amount: 52.10,
    currency: "GBP",
    transaction_date: "2026-01-08T15:20:00Z",
    transaction_ip: "82.45.123.100",
    transaction_location: "London, UK",
    billing_address_ip: "82.45.123.100",
    decline_code: 0,
    decline_reason: "",
    card_present: true,
    device_fingerprint: "device_ABC123",
    transaction_type: "pos_purchase",
    account_balance: 1495.73,
  },
];

export const getTransactions = async (): Promise<Transaction[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 800));
  return mockTransactions;
};

export const formatTransactionDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatTransactionTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getTransactionStatusColor = (declineCode: number): string => {
  if (declineCode === 0) return "text-green-600";
  if (declineCode >= 90) return "text-red-600";
  if (declineCode >= 50) return "text-orange-600";
  return "text-yellow-600";
};

export const getTransactionStatusBadge = (declineCode: number): string => {
  if (declineCode === 0) return "Approved";
  if (declineCode >= 90) return "Declined";
  if (declineCode >= 50) return "Declined";
  return "Pending";
};
