import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { SignOut } from '@phosphor-icons/react';
import { logout as lgt } from '../store/authSlice.js';
import { logoutUser } from '../../appwrite/auth.js';
import ConfirmModal from './ConfirmModal.jsx';

const Logoutbtn = ({ compact = false, className = '' }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logoutUser();
    } finally {
      dispatch(lgt());
      setShowConfirm(false);
      setIsLoading(false);
      navigate('/');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        aria-label="Sign out"
        className={`inline-flex items-center gap-2 text-sm text-[#A1A1AA] hover:text-[#F4F4F5] rounded-lg transition-colors ${
          compact ? 'p-2 hover:bg-[#18181D]' : 'px-3 py-2 hover:bg-[#18181D]'
        } ${className}`}
      >
        <SignOut size={18} weight="regular" />
        {!compact && <span>Sign Out</span>}
      </button>

      <ConfirmModal
        isOpen={showConfirm}
        title="Sign out of Nexus?"
        message="You can sign back in anytime to continue writing, publishing stories, and joining discussions."
        confirmText="Sign Out"
        cancelText="Stay Signed In"
        onConfirm={handleLogout}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  );
};

export default Logoutbtn;
