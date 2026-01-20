// components/ConfirmToast.jsx
import React from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiCheck, FiX, FiAlertCircle, FiInfo, FiTrash2 } from 'react-icons/fi';

export const showConfirmToast = (message, onConfirm, onCancel = null) => {
  const ToastContent = ({ closeToast }) => {
    const handleConfirm = () => {
      closeToast();
      if (onConfirm) onConfirm();
    };

    const handleCancel = () => {
      closeToast();
      if (onCancel) onCancel();
    };

    return (
      <div className="p-4 bg-gradient-to-r from-purple-900/90 to-indigo-900/90 border border-purple-500 rounded-lg backdrop-blur-sm">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 bg-purple-700/50 rounded-lg">
            <FiAlertCircle className="text-purple-300" size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-white font-semibold mb-1">Confirm Action</h4>
            <p className="text-gray-300 text-sm">{message}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#D7354B] to-[#2A0202] text-white py-2 px-4 rounded-lg font-medium hover:from-[#8682AD] hover:to-[#0F0A3D] transition-colors text-sm"
          >
            <FiCheck size={16} />
            Confirm
          </button>
          <button
            onClick={handleCancel}
            className="flex-1 flex items-center justify-center gap-2 bg-gray-700 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm"
          >
            <FiX size={16} />
            Cancel
          </button>
        </div>
      </div>
    );
  };

  return toast(<ToastContent />, {
    position: "top-center",
    autoClose: false,
    closeButton: false,
    draggable: false,
    closeOnClick: false,
    pauseOnHover: true,
    className: "confirm-toast",
    bodyClassName: "p-0",
  });
};

export const showSuccessToast = (message) => {
  toast.success(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });
};

export const showErrorToast = (message) => {
  toast.error(message, {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });
};

export const showInfoToast = (message) => {
  toast.info(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });
};