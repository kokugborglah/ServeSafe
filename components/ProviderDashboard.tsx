import React, { useState } from 'react';
import { IconWallet, IconBank, IconCheck, IconSparkles, IconDollar } from '../constants';

interface ProviderDashboardProps {
  earningsBalance: number;
  onWithdraw: (amount: number) => void;
  onBack: () => void;
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ earningsBalance, onWithdraw, onBack }) => {
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const handleWithdrawClick = () => {
    if (earningsBalance <= 0) return;
    
    setIsWithdrawing(true);
    
    // Simulate API call delay
    setTimeout(() => {
      onWithdraw(earningsBalance);
      setIsWithdrawing(false);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button 
        onClick={onBack}
        className="mb-6 text-slate-500 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
      >
        ← Back to Marketplace
      </button>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Sidebar / Info */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                 <IconSparkles className="w-6 h-6 text-blue-300" />
               </div>
               <div>
                 <h2 className="font-bold text-lg">Provider Hub</h2>
                 <p className="text-slate-400 text-sm">Manage earnings</p>
               </div>
            </div>
            <div className="border-t border-slate-700 pt-4 mt-4 space-y-2 text-sm text-slate-300">
               <div className="flex justify-between">
                 <span>Active Jobs</span>
                 <span className="text-white font-bold">0</span>
               </div>
               <div className="flex justify-between">
                 <span>Completed</span>
                 <span className="text-white font-bold">0</span>
               </div>
               <div className="flex justify-between">
                 <span>Rating</span>
                 <span className="text-white font-bold">--</span>
               </div>
            </div>
          </div>
        </div>

        {/* Main Earnings Area */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
             <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Available Earnings</h2>
                  <p className="text-slate-500">Funds released from Escrow, ready to withdraw.</p>
                </div>
                <div className="p-3 bg-green-50 rounded-full text-green-600">
                  <IconWallet className="w-8 h-8" />
                </div>
             </div>

             <div className="bg-slate-50 rounded-xl p-8 text-center mb-8 border border-slate-100">
                <div className="text-5xl font-extrabold text-slate-900 mb-2">
                  GHS {earningsBalance.toFixed(2)}
                </div>
                <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Net Balance</p>
             </div>

             <div className="space-y-4">
               <button
                 onClick={handleWithdrawClick}
                 disabled={earningsBalance <= 0 || isWithdrawing}
                 className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {isWithdrawing ? (
                   <span className="animate-pulse">Processing Withdrawal...</span>
                 ) : (
                   <>
                     <IconBank className="w-5 h-5" />
                     Withdraw to Bank / MoMo
                   </>
                 )}
               </button>
               
               <p className="text-center text-xs text-slate-400">
                 Withdrawals to Mobile Money are processed instantly. Bank transfers may take 1-2 business days.
                 Standard withdrawal fees apply.
               </p>
             </div>
          </div>

          {/* Transaction History Stub */}
          <div className="mt-6 bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Recent Activity</h3>
            {earningsBalance === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No recent transactions found.
              </div>
            ) : (
               <div className="flex justify-between items-center py-3 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <IconCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Job Completed</p>
                      <p className="text-xs text-slate-500">Escrow Released</p>
                    </div>
                  </div>
                  <span className="font-bold text-green-600">+ GHS {earningsBalance.toFixed(2)}</span>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;