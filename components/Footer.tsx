import React from 'react';
import { IconSparkles } from '../constants';

interface FooterProps {
  onNavigate: (docId: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 py-12 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <IconSparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white">ServeSafe</span>
          </div>
          <p className="text-sm text-slate-400">
            Connecting you with trusted professionals. Secure payments, AI-powered insights, and peace of mind.
          </p>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-white font-bold mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">Help Center / FAQ</button>
            </li>
            <li>
              <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">Dispute Resolution</button>
            </li>
            <li>
              <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">Safety Tips</button>
            </li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="text-white font-bold mb-4">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => onNavigate('terms')} className="hover:text-white transition-colors">Terms & Conditions</button></li>
            <li><button onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
            <li><button onClick={() => onNavigate('cookies')} className="hover:text-white transition-colors">Cookie Policy</button></li>
            <li><button onClick={() => onNavigate('aup')} className="hover:text-white transition-colors">Acceptable Use Policy</button></li>
          </ul>
        </div>

        {/* Agreements */}
        <div>
          <h4 className="text-white font-bold mb-4">Agreements</h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => onNavigate('client_agreement')} className="hover:text-white transition-colors">Client User Agreement</button></li>
            <li><button onClick={() => onNavigate('provider_agreement')} className="hover:text-white transition-colors">Provider User Agreement</button></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-6xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} ServeSafe Marketplace. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;