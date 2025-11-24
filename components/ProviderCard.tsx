import React from 'react';
import { ServiceProvider } from '../types';
import { IconStar, IconShield, IconCheck } from '../constants';

interface ProviderCardProps {
  provider: ServiceProvider;
  onSelect: (provider: ServiceProvider) => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onSelect }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 transition-all hover:shadow-md hover:border-blue-200 flex flex-col sm:flex-row gap-6">
      <div className="flex-shrink-0">
        <img 
          src={provider.avatar} 
          alt={provider.name} 
          className="w-20 h-20 rounded-full object-cover border-2 border-slate-100"
        />
      </div>
      <div className="flex-grow">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              {provider.name}
              {provider.verified && (
                <span className="text-blue-500" title="Verified Provider">
                  <IconShield className="w-5 h-5" />
                </span>
              )}
            </h3>
            <p className="text-slate-500 font-medium">{provider.role}</p>
          </div>
          <div className="flex flex-col items-end">
             <div className="flex items-center gap-1 text-amber-500 font-bold">
               <IconStar className="w-4 h-4 fill-current" />
               <span>{provider.rating}</span>
             </div>
             <span className="text-xs text-slate-400">({provider.completedJobs} jobs)</span>
          </div>
        </div>
        
        <p className="mt-3 text-slate-600 text-sm line-clamp-2">{provider.bio}</p>
        
        <div className="mt-4 flex flex-wrap gap-2">
          {provider.skills.map(skill => (
            <span key={skill} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md font-medium">
              {skill}
            </span>
          ))}
        </div>
      </div>
      
      <div className="flex flex-col justify-between items-end border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-6 min-w-[140px]">
        <div className="text-right w-full sm:w-auto flex justify-between sm:block items-center">
            <span className="text-sm text-slate-400">Starting at</span>
            <div className="text-xl font-bold text-slate-900">GHS {provider.hourlyRate}<span className="text-sm font-normal text-slate-500">/hr</span></div>
        </div>
        <button 
          onClick={() => onSelect(provider)}
          className="w-full mt-4 sm:mt-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          View Profile
        </button>
      </div>
    </div>
  );
};

export default ProviderCard;