import React from 'react';
import { LEGAL_DOCS } from '../legalContent';

interface LegalViewProps {
  initialDocId?: string;
  onClose: () => void;
}

const LegalView: React.FC<LegalViewProps> = ({ initialDocId = 'faq', onClose }) => {
  const [activeDocId, setActiveDocId] = React.useState(initialDocId);

  const activeDoc = LEGAL_DOCS[activeDocId] || LEGAL_DOCS['faq'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6 text-sm">
        <button onClick={onClose} className="text-slate-500 hover:text-blue-600 font-medium">
          Home
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900">Help Center & Legal</span>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-2">
          <h2 className="font-bold text-slate-900 mb-4 px-3">Documents</h2>
          
          <button 
            onClick={() => setActiveDocId('faq')}
            className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeDocId === 'faq' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            FAQ & Help
          </button>
          
          <div className="h-px bg-slate-200 my-2 mx-3"></div>
          
          <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Legal</p>
          
          {Object.values(LEGAL_DOCS).filter(d => d.id !== 'faq').map((doc) => (
            <button
              key={doc.id}
              onClick={() => setActiveDocId(doc.id)}
              className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeDocId === doc.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {doc.title}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-grow bg-white rounded-xl border border-slate-200 shadow-sm p-8 min-h-[600px]">
          <h1 className="text-3xl font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100">
            {activeDoc.title}
          </h1>
          
          {/* Render HTML Content */}
          <div 
            className="prose prose-slate max-w-none text-slate-700"
            dangerouslySetInnerHTML={{ __html: activeDoc.content }}
          />
        </div>
      </div>
    </div>
  );
};

export default LegalView;