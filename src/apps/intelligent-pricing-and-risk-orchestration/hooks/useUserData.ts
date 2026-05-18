import { useMemo } from 'react';
import { useAuth } from '@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth';
import {
  useCustomers,
  usePolicies,
  useInvoices,
  useClaims,
  useCompanies,
} from '@/apps/intelligent-pricing-and-risk-orchestration/hooks/usePolicyData';

export function useUserData() {
  const { user } = useAuth();
  const { data: customers, isLoading: customersLoading, error: customersError } = useCustomers();
  const { data: policies, isLoading: policiesLoading } = usePolicies();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const { data: claims, isLoading: claimsLoading } = useClaims();
  const { data: companies, isLoading: companiesLoading } = useCompanies();

  const currentCustomer = useMemo(() => {
    if (!customers || !user?.email) return null;
    const userEmail = user.email.toLowerCase().trim();
    return customers.find(c => c.customer_email.toLowerCase().trim() === userEmail) || null;
  }, [customers, user?.email]);

  const userPolicies = useMemo(() => {
    if (!policies || !currentCustomer) return [];
    return policies.filter(p => p.customer_id === currentCustomer.customer_id);
  }, [policies, currentCustomer]);

  const userInvoices = useMemo(() => {
    if (!invoices || !user?.email) return [];
    const userEmail = user.email.toLowerCase().trim();
    return invoices.filter(i => i.customer_email.toLowerCase().trim() === userEmail);
  }, [invoices, user?.email]);

  const userClaims = useMemo(() => {
    if (!claims || !currentCustomer) return [];
    return claims.filter(c => c.customer_id === currentCustomer.customer_id);
  }, [claims, currentCustomer]);

  const stats = useMemo(() => {
    const activePolicies = userPolicies.filter(p => p.policy_status === 'Active').length;
    const pendingClaims = userClaims.filter(c => c.claim_status === 'Pending').length;
    const approvedClaims = userClaims.filter(c => c.claim_status === 'Approved').length;
    const totalPolicyCoverage = userPolicies.reduce((sum, p) => sum + p.policy_amount, 0);
    const totalUtilized = userPolicies.reduce((sum, p) => sum + p.policy_utilised, 0);
    const approvedInvoices = userInvoices.filter(i => i.bill_status === 'Approved').length;
    return {
      activePolicies, pendingClaims, approvedClaims,
      totalPolicyCoverage, totalUtilized, approvedInvoices,
      totalInvoices: userInvoices.length, totalClaims: userClaims.length,
    };
  }, [userPolicies, userClaims, userInvoices]);

  const isLoading = customersLoading || policiesLoading || invoicesLoading || claimsLoading || companiesLoading;
  const hasError = !!customersError;
  const userEmail = user?.email || '';

  return {
    currentCustomer, userPolicies, userInvoices, userClaims,
    companies: companies || [], stats, isLoading, hasError, userEmail,
  };
}
