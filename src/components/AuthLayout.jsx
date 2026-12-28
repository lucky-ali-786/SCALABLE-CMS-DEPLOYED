import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Protected({ children, authentication = true }) {
  const navigate = useNavigate();
  const location = useLocation();
  const authStatus = useSelector((state) => state.auth.status);
  const authorized = authStatus === authentication;

  useEffect(() => {
    if (authentication && !authStatus) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
    } else if (!authentication && authStatus) {
      navigate('/', { replace: true });
    }
  }, [authStatus, navigate, authentication, location.pathname]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-[#222228] border-t-[#E85D3F] animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
