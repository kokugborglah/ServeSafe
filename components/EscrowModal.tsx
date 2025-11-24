import React, { useState } from 'react';
import { Quote, ServiceProvider } from '../types';
import { IconShield, IconCheck, IconX, IconDollar, IconWallet, IconStar } from '../constants';

interface EscrowModalProps {
  quote: Quote;
  provider: ServiceProvider;
  walletBalance: number;
  onClose: () => void;
  onUpdateStatus: (status: Quote['status']) => void;
  onOpenTopUp: () => void;
  onRateService: (rating: number, comment: string) => void;
}

const EscrowModal: React.FC<EscrowModalProps> = ({ 
  quote, 
  provider, 
  walletBalance,
  onClose, 
  onUpdateStatus,
  onOpenTopUp,
  onRateService
}) => {
  const [isRating, setIsRating] = useState(false);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingComment, setRatingComment] = useState('');

  // Math Logic
  // Quote Amount = The Provider's desired "Base Price" (what they type in)
  const clientFee = quote.amount * 0.10;
  const providerFee = quote.amount * 0.10;
  
  const totalClientPays = quote.amount + clientFee;
  const totalProviderReceives = quote.amount - providerFee;
  const totalPlatformRevenue = clientFee + providerFee;
  
  const rewardsPoints = Math.floor(quote.amount * 0.5); // 0.5 points per GHS
  
  const hasInsufficientFunds = walletBalance < totalClientPays;

  const handlePayment = () => {
    if (hasInsufficientFunds) {
      onOpenTopUp();
    } else {
      onUpdateStatus('ACCEPTED_ESCROW');
    }
  };

  const submitRating = () => {
    onRateService(ratingValue, ratingComment);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <IconShield className="w-6 h-6" />
              <h2 className="text-lg font-bold">Secure Escrow Payment</h2>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <IconX className="w-6 h-6" />
            </button>
          </div>
          <p className="text-blue-100 text-sm mt-1">Transaction ID: #{quote.id.slice(0, 8)}</p>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Status Tracker */}
          <div className="flex justify-between items-center mb-8 relative">
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-200 -z-10"></div>
            {['PENDING', 'ACCEPTED_ESCROW', 'WORK_COMPLETED', 'FUNDS_RELEASED'].map((step, idx) => {
               const steps = ['PENDING', 'ACCEPTED_ESCROW', 'WORK_COMPLETED', 'FUNDS_RELEASED'];
               const currentIdx = steps.indexOf(quote.status);
               const isCompleted = idx <= currentIdx;
               return (
                 <div key={step} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-slate-300 text-slate-300'}`}>
                   {idx + 1}
                 </div>
               );
            })}
          </div>

          {!isRating ? (
            <div className="space-y-4">
              
              {/* Primary Total Display (What the Client Sees) */}
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
                <p className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-1">Total Amount Due</p>
                <div className="text-4xl font-extrabold text-slate-900 mb-2">
                  GHS {totalClientPays.toFixed(2)}
                </div>
                <div className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                  Includes all service & platform fees
                </div>

                <div className="border-t border-slate-200 mt-4 pt-4">
                   <div className="flex justify-between items-center text-sm">
                      <span className="flex items-center gap-1 text-slate-500">
                        <IconWallet className="w-4 h-4" /> Wallet Balance
                      </span>
                      <span className={`font-bold ${hasInsufficientFunds ? 'text-red-500' : 'text-green-600'}`}>
                        GHS {walletBalance.toFixed(2)}
                      </span>
                   </div>
                </div>
              </div>

              {/* Loyalty Points */}
              <div className="bg-green-50 p-3 rounded-lg border border-green-100 flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-full text-green-600">
                  <IconDollar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-green-800">Rewards</p>
                  <p className="text-xs text-green-600">You will earn {rewardsPoints} loyalty points for this job.</p>
                </div>
              </div>
              
              {/* Digital Receipt View (Funds Released) */}
              {quote.status === 'FUNDS_RELEASED' && (
                <div className="bg-white border-2 border-dashed border-slate-200 p-4 rounded-lg space-y-2 text-sm text-slate-600 relative">
                   <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-slate-400 text-xs uppercase font-bold">Payment Receipt</div>
                   <div className="flex justify-between">
                     <span>Date:</span>
                     <span className="font-medium">{new Date().toLocaleDateString()}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Provider:</span>
                     <span className="font-medium">{provider.name}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Service:</span>
                     <span className="font-medium truncate max-w-[150px]">{quote.serviceDescription}</span>
                   </div>
                   <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-100">
                     <span>Total Paid:</span>
                     <span>GHS {totalClientPays.toFixed(2)}</span>
                   </div>
                   <div className="flex justify-center pt-2">
                      <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <IconCheck className="w-3 h-3" /> Paid from Escrow
                      </span>
                   </div>
                </div>
              )}

              {/* Provider Transparency Box (Only visible to Provider/Admin context - Simulated here) */}
              <div className="mt-6 border-t border-slate-100 pt-4">
                 <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                   <h4 className="text-xs font-bold text-amber-800 uppercase mb-2 flex items-center gap-1">
                     <IconShield className="w-3 h-3" /> Provider Transparency View
                   </h4>
                   <p className="text-xs text-amber-700 mb-2">
                     This breakdown is provided to ensure you understand the fee structure. The client sees the total inclusive price.
                   </p>
                   <div className="space-y-1 text-xs text-slate-600">
                     <div className="flex justify-between">
                       <span>Client Pays Total:</span>
                       <span className="font-bold">GHS {totalClientPays.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between text-red-400">
                       <span>Less Client Fee (10%):</span>
                       <span>-GHS {clientFee.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between text-red-400">
                       <span>Less Provider Fee (10%):</span>
                       <span>-GHS {providerFee.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between border-t border-amber-200 pt-1 mt-1 font-bold text-green-700">
                       <span>Your Net Payout:</span>
                       <span>GHS {totalProviderReceives.toFixed(2)}</span>
                     </div>
                   </div>
                 </div>
              </div>
            </div>
          ) : (
            /* Rating Form */
            <div className="space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="text-center">
                <h3 className="text-xl font-bold text-slate-900">Rate Your Experience</h3>
                <p className="text-slate-500 text-sm">How was your service with {provider.name}?</p>
              </div>

              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star}
                    onClick={() => setRatingValue(star)}
                    className="p-1 transition-transform hover:scale-110 focus:outline-none"
                  >
                    <IconStar 
                      className={`w-10 h-10 ${star <= ratingValue ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-100'}`} 
                    />
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Comments (Optional)</label>
                <textarea
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                  placeholder="Share details about your experience..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                ></textarea>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50">
          {!isRating ? (
            <>
              {quote.status === 'PENDING' && (
                <button 
                  onClick={handlePayment}
                  className={`w-full py-3 font-bold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
                    hasInsufficientFunds 
                      ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-200' 
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
                  }`}
                >
                  {hasInsufficientFunds ? (
                    <>
                      <IconWallet className="w-5 h-5" />
                      Load Wallet & Pay GHS {totalClientPays.toFixed(2)}
                    </>
                  ) : (
                    <>
                      <IconShield className="w-5 h-5" />
                      Secure Payment (GHS {totalClientPays.toFixed(2)})
                    </>
                  )}
                </button>
              )}

              {quote.status === 'ACCEPTED_ESCROW' && (
                 <div className="text-center">
                   <p className="text-slate-600 mb-3 text-sm">Work in progress. Waiting for provider completion.</p>
                   <button 
                    onClick={() => onUpdateStatus('WORK_COMPLETED')}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition-all"
                   >
                     Simulate: Provider Marks Done
                   </button>
                 </div>
              )}

              {quote.status === 'WORK_COMPLETED' && (
                <button 
                  onClick={() => onUpdateStatus('FUNDS_RELEASED')}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2"
                >
                  <IconCheck className="w-5 h-5" />
                  Approve & Release Funds
                </button>
              )}

               {quote.status === 'FUNDS_RELEASED' && (
                <div className="text-center space-y-4">
                  <div>
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full text-green-600 mb-2">
                      <IconCheck className="w-6 h-6" />
                    </div>
                    <p className="text-green-700 font-bold">Transaction Complete</p>
                    <p className="text-xs text-slate-500">Funds released to provider.</p>
                  </div>
                  <button 
                    onClick={() => setIsRating(true)}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <IconStar className="w-4 h-4" />
                    Rate Service
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex gap-3">
              <button 
                onClick={() => setIsRating(false)}
                className="px-6 py-3 border border-slate-300 text-slate-600 font-bold rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={submitRating}
                disabled={ratingValue === 0}
                className="flex-grow py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Submit Review
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EscrowModal;