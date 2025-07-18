import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 5;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (data.session) {
        const returnTo = localStorage.getItem('returnTo');
        const orderData = localStorage.getItem('orderData');
        localStorage.removeItem('returnTo');
        localStorage.removeItem('orderData');
        if (returnTo && orderData) {
          navigate(returnTo, { state: JSON.parse(orderData) });
        } else {
          navigate('/');
        }
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(checkSession, 500);
      } else {
        navigate('/login');
      }
    };

    checkSession();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
};

export default AuthCallback;