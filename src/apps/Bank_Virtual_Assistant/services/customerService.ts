/**
 * Customer data service - simulates loading from Excel
 */

export interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  account_number: number;
  card_number: string;
  card_type: string;
  registration_date: string;
  typical_login_ip: string;
  typical_location: string;
  average_monthly_spend: number;
  typical_merchants: string[];
  status: string;
}

// Mock data from 01_Customers.xlsx
const mockCustomer: Customer = {
  customer_id: "CUST001",
  name: "John Smith",
  email: "john.smith@email.com",
  phone: "+44-7700-900001",
  account_number: 12345678,
  card_number: "4532-XXXX-XXXX-1234",
  card_type: "debit",
  registration_date: "2020-03-15",
  typical_login_ip: "82.45.123.100",
  typical_location: "London, UK",
  average_monthly_spend: 1500,
  typical_merchants: ["Tesco", "Amazon UK", "Shell", "Starbucks"],
  status: "active"
};

export const getCustomerDetails = async (): Promise<Customer> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return mockCustomer;
};

export const formatCardNumber = (cardNumber: string): string => {
  return cardNumber;
};

export const formatCurrency = (amount: number, currency: string = "GBP"): string => {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};
