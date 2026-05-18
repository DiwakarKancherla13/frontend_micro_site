import { useQuery } from '@tanstack/react-query';
import { Customer, Company, Policy, Invoice, Claim } from '@/apps/intelligent-pricing-and-risk-orchestration/types/policy';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '@/apps/intelligent-pricing-and-risk-orchestration/lib/supabaseConfig';

const BASE_URL = `${SUPABASE_URL}/functions/v1/policy-api`;

async function fetchData<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}/${endpoint}`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}`);
  }
  return response.json();
}

export function useCustomers() {
  return useQuery<Customer[]>({
    queryKey: ['ipro-customers'],
    queryFn: () => fetchData<Customer[]>('customers'),
    staleTime: 60 * 1000,
    retry: 3,
    retryDelay: (i) => Math.min(1000 * 2 ** i, 30000),
  });
}

export function useCompanies() {
  return useQuery<Company[]>({
    queryKey: ['ipro-companies'],
    queryFn: () => fetchData<Company[]>('companies'),
    staleTime: 60 * 1000,
    retry: 3,
  });
}

export function usePolicies() {
  return useQuery<Policy[]>({
    queryKey: ['ipro-policies'],
    queryFn: () => fetchData<Policy[]>('policies'),
    staleTime: 60 * 1000,
    retry: 3,
  });
}

export function useInvoices() {
  return useQuery<Invoice[]>({
    queryKey: ['ipro-invoices'],
    queryFn: () => fetchData<Invoice[]>('invoices'),
    staleTime: 60 * 1000,
    retry: 3,
  });
}

export function useClaims() {
  return useQuery<Claim[]>({
    queryKey: ['ipro-claims'],
    queryFn: () => fetchData<Claim[]>('claims'),
    staleTime: 60 * 1000,
    retry: 3,
  });
}
