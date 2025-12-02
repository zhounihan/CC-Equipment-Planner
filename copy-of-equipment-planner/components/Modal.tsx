
import React, { useState, useEffect } from 'react';
import WarningIcon from './icons/WarningIcon';
import CheckIcon from './icons/CheckIcon';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode;
  variant?: 'warning' | 'confirmation';
  confirmText?: string;
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  children, 
  variant = 'warning', 
  confirmText = 'Confirm' 
}) => {
  const [isShowing, setIsShowing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsShowing(true);
    } else {
      setIsShowing(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsShowing(false);
    // Allow animation to complete before calling parent close handler
    setTimeout(onClose, 200); 
  };
  
  const handleConfirm = () => {
    onConfirm();
    handleClose();
  };

  if (!isOpen && !isShowing) return null;

  const isWarning = variant === 'warning';
  
  const Icon = isWarning ? WarningIcon : CheckIcon;
  const iconBgColor = isWarning ? 'bg-yellow-100' : 'bg-indigo-100';
  const iconTextColor = isWarning ? 'text-yellow-600' : 'text-indigo-600';
  const buttonBgColor = isWarning ? 'bg-yellow-600' : 'bg-indigo-600';
  const buttonHoverBgColor = isWarning ? 'hover:bg-yellow-700' : 'hover:bg-indigo-700';
  const buttonRingColor = isWarning ? 'focus:ring-yellow-500' : 'focus:ring-indigo-500';

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-200 ${isShowing ? 'bg-black bg-opacity-50' : 'bg-opacity-0'}`} 
      aria-modal="true" 
      role="dialog"
      onClick={handleClose}
    >
      <div 
        className={`bg-white rounded-lg shadow-xl max-w-lg w-full m-4 transition-all duration-200 ${isShowing ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-start">
            <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${iconBgColor} sm:mx-0 sm:h-10 sm:w-10`}>
              <Icon className={`h-6 w-6 ${iconTextColor}`} />
            </div>
            <div className="ml-4 text-left">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {title}
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-500">
                  {children}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
          <button
            type="button"
            className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white ${buttonBgColor} ${buttonHoverBgColor} focus:outline-none focus:ring-2 focus:ring-offset-2 ${buttonRingColor} sm:ml-3 sm:w-auto sm:text-sm`}
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
            onClick={handleClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;