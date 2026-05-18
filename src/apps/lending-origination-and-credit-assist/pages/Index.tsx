import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/apps/lending-origination-and-credit-assist/contexts/AuthContext';

const BASE = '/lending-origination-and-credit-assist';

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    navigate(isAuthenticated ? `${BASE}/dashboard` : `${BASE}/login`, { replace: true });
  }, [isAuthenticated, navigate]);

  return null;
};

export default Index;
