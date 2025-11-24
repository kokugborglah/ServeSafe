import React, { useState } from 'react';
import { IconX, IconCreditCard, IconShield } from '../constants';

interface TopUpModalProps {
  onClose: () => void;
  onSuccess: (amount: number) => void;
  userEmail?: string;
}

// TODO: REPLACE THIS WITH YOUR ACTUAL PAYSTACK PUBLIC KEY
const PAYSTACK_PUBLIC_KEY = 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

const TopUpModal: React.FC<TopUpModalProps> = ({ onClose, onSuccess, userEmail = 'customer@example.com' }) => {
  const [amount, setAmount] = useState<string>('50');
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return;

    // Developer Experience Check
    if (PAYSTACK_PUBLIC_KEY === 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
      alert("DEVELOPER NOTE: You must replace 'PAYSTACK_PUBLIC_KEY' in components/TopUpModal.tsx with your actual Paystack Public Key to process payments.");
      return;
    }

    setIsLoading(true);

    // Check if Paystack script is loaded
    const paystackPop = (window as any).PaystackPop;

    if (!paystackPop) {
      alert("Paystack connection failed. Please check your internet connection.");
      setIsLoading(false);
      return;
    }

    const handler = paystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: userEmail,
      amount: numAmount * 100, // Paystack expects amount in lowest currency unit (kobo/pesewa/cents)
      currency: 'GHS', 
      channels: ['card', 'mobile_money'],
      callback: (response: any) => {
        // Payment successful
        onSuccess(numAmount);
        onClose();
        setIsLoading(false);
      },
      onClose: () => {
        setIsLoading(false);
      }
    });

    handler.openIframe();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
        <div className="bg-slate-900 p-4 flex justify-between items-center text-white">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <IconCreditCard className="w-5 h-5 text-blue-400" />
            Add Funds to Wallet
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <IconX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Amount to Load</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">GHS</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-14 pr-4 py-3 text-2xl font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-3 mb-6">
             <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
               <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm text-blue-600 font-bold text-xs">P</div>
               <div className="text-sm">
                 <p className="font-bold text-slate-800">Secured by Paystack</p>
                 <p className="text-xs text-slate-500">Cards & Mobile Money accepted</p>
               </div>
             </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Connecting...' : `Pay Now`}
          </button>
          
          <p className="text-xs text-center text-slate-400 mt-4 flex items-center justify-center gap-1">
            <IconShield className="w-3 h-3" />
            Payments are encrypted and secure
          </p>
        </div>
      </div>
    </div>
  );
};

export default TopUpModal;