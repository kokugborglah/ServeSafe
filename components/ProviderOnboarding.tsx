import React, { useState } from 'react';
import { IconShield, IconUserPlus, IconMapPin, IconCheck, IconDollar, IconSparkles } from '../constants';
import { generateProviderProfile } from '../services/geminiService';

interface ProviderOnboardingProps {
  onBack: () => void;
}

const ProviderOnboarding: React.FC<ProviderOnboardingProps> = ({ onBack }) => {
  const [step, setStep] = useState(1);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    location: '',
    role: 'Plumber',
    hourlyRate: '',
    skills: '',
    bio: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAiGenerate = async () => {
    setIsLoadingAi(true);
    try {
      const result = await generateProviderProfile(formData.role);
      setFormData(prev => ({
        ...prev,
        bio: result.bio,
        skills: result.skills.join(', ')
      }));
    } catch (e) {
      alert("Could not generate profile. Please try again.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit to backend
    alert("Registration submitted! We will verify your details.");
    onBack();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button 
        onClick={onBack}
        className="mb-6 text-slate-500 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
      >
        ← Back to Home
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-blue-600 p-8 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <IconUserPlus className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Join as a Pro</h1>
              <p className="text-blue-100">Expand your business with ServeSafe</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm font-medium bg-blue-700/50 inline-flex px-4 py-2 rounded-lg">
            <span className={step >= 1 ? "text-white" : "text-blue-300"}>1. Profile</span>
            <span className="text-blue-400">→</span>
            <span className={step >= 2 ? "text-white" : "text-blue-300"}>2. Services</span>
            <span className="text-blue-400">→</span>
            <span className={step >= 3 ? "text-white" : "text-blue-300"}>3. Financials</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Basic Information</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name}
                    onChange={e => handleInputChange('name', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                    placeholder="John Doe" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Business Name (Optional)</label>
                  <input 
                    type="text" 
                    value={formData.businessName}
                    onChange={e => handleInputChange('businessName', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                    placeholder="John's Plumbing Co." 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Service Location (City/Area)</label>
                <div className="relative">
                   <IconMapPin className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                   <input 
                     required 
                     type="text" 
                     value={formData.location}
                     onChange={e => handleInputChange('location', e.target.value)}
                     className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                     placeholder="e.g. San Francisco Bay Area" 
                   />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  <span className="font-bold">Tip:</span> Being specific helps local clients find you faster via our Map search.
                </p>
              </div>

              <div className="pt-4">
                <button type="button" onClick={() => setStep(2)} className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">
                  Next Step
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900">Services & Skills</h2>
                <button 
                  type="button"
                  onClick={handleAiGenerate}
                  disabled={isLoadingAi}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors border border-indigo-200"
                >
                  <IconSparkles className={`w-4 h-4 ${isLoadingAi ? 'animate-spin' : ''}`} />
                  {isLoadingAi ? 'Generating...' : 'Auto-fill with AI'}
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Primary Role</label>
                <select 
                  value={formData.role}
                  onChange={e => handleInputChange('role', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Plumber">Plumber</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Carpenter">Carpenter</option>
                  <option value="Cleaner">Cleaner</option>
                  <option value="Interior Designer">Interior Designer</option>
                  <option value="Web Developer">Web Developer</option>
                  <option value="Handyman">Handyman</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Hourly Rate (GHS)</label>
                <input 
                  required 
                  type="number" 
                  value={formData.hourlyRate}
                  onChange={e => handleInputChange('hourlyRate', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                  placeholder="50" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Specific Skills (Comma separated)</label>
                <input 
                  required 
                  type="text" 
                  value={formData.skills}
                  onChange={e => handleInputChange('skills', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                  placeholder="e.g. Pipe Repair, Water Heater, Leak Detection" 
                />
                <p className="mt-2 text-xs text-slate-500">
                  <span className="font-bold">Important:</span> List detailed skills. Our AI uses these keywords to match you with client requests.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Professional Bio</label>
                <textarea 
                  required 
                  rows={3}
                  value={formData.bio}
                  onChange={e => handleInputChange('bio', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500" 
                  placeholder="Briefly describe your experience and approach..." 
                />
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setStep(1)} className="px-6 py-3 text-slate-600 hover:bg-slate-50 font-bold rounded-lg transition-colors">Back</button>
                <button type="button" onClick={() => setStep(3)} className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">Next Step</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Financial Setup & Commission</h2>
              
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <div className="flex items-start gap-3">
                   <div className="p-2 bg-amber-100 rounded-full text-amber-600">
                     <IconDollar className="w-5 h-5" />
                   </div>
                   <div>
                     <h3 className="font-bold text-amber-900 mb-2">How Our Commission Works</h3>
                     <p className="text-sm text-amber-800 mb-3 leading-relaxed">
                       To maintain our platform and secure escrow services, we apply a clear fee structure. 
                       <br/><br/>
                       <strong>Transparency for You:</strong>
                       <br/>
                       We automatically calculate fees so you don't have to doing the math during negotiations.
                       When the client views your quote, they see a single <strong>All-Inclusive Price</strong> that covers your payout + both platform fees.
                     </p>
                     <ul className="text-xs space-y-2 text-amber-800 bg-white/50 p-3 rounded-lg">
                       <li className="flex justify-between"><span>If your Base Rate is:</span> <strong>GHS 100.00</strong></li>
                       <li className="flex justify-between"><span>Client pays (Total):</span> <strong>GHS 110.00</strong> <span className="text-slate-500">(Includes 10% fee)</span></li>
                       <li className="flex justify-between text-green-700 font-bold"><span>You receive (Net):</span> <strong>GHS 90.00</strong> <span className="font-normal text-slate-500">(After 10% fee)</span></li>
                     </ul>
                   </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                  <input type="checkbox" required className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                  <span className="text-sm text-slate-700">I agree to the 10% commission fee and the platform Terms of Service.</span>
                </label>
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setStep(2)} className="px-6 py-3 text-slate-600 hover:bg-slate-50 font-bold rounded-lg transition-colors">Back</button>
                <button type="submit" className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center gap-2">
                  <IconCheck className="w-5 h-5" />
                  Complete Registration
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProviderOnboarding;