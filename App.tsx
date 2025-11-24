import React, { useState, useEffect, useRef } from 'react';
import { 
  AppView, 
  ServiceProvider, 
  Quote, 
  ChatMessage, 
  MarketAnalysisResult, 
  MapResult 
} from './types';
import { 
  categorizeServiceRequest, 
  analyzeMarketRates, 
  findNearbyPlaces, 
  getConciergeResponse 
} from './services/geminiService';
import { 
  MOCK_PROVIDERS, 
  IconSearch, 
  IconSparkles, 
  IconMessage, 
  IconMapPin,
  IconShield,
  IconWallet,
  IconUserPlus
} from './constants';
import ProviderCard from './components/ProviderCard';
import EscrowModal from './components/EscrowModal';
import TopUpModal from './components/TopUpModal';
import ProviderOnboarding from './components/ProviderOnboarding';
import SupportWidget from './components/SupportWidget';
import Footer from './components/Footer';
import LegalView from './components/LegalView';

function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [providers, setProviders] = useState<ServiceProvider[]>(MOCK_PROVIDERS);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  
  // Wallet State
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);

  // Quote State
  const [activeQuote, setActiveQuote] = useState<Quote | null>(null);
  
  // AI State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [marketAnalysis, setMarketAnalysis] = useState<MarketAnalysisResult | null>(null);
  const [mapPlaces, setMapPlaces] = useState<MapResult | null>(null);
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Legal Doc State
  const [activeLegalDoc, setActiveLegalDoc] = useState<string>('faq');

  useEffect(() => {
    // Get location on mount for maps grounding
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.log("Location denied, defaulting to SF", err)
    );
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsAiLoading(true);
    setView(AppView.SEARCH_RESULTS);
    setMarketAnalysis(null);
    setMapPlaces(null);

    try {
      // 1. Flash-Lite: Categorize
      const category = await categorizeServiceRequest(searchQuery);
      
      // Filter mock providers - Sort by Rating Descending
      const filtered = MOCK_PROVIDERS.filter(p => 
        p.role.toLowerCase().includes(category.toLowerCase()) || 
        p.skills.some(s => s.toLowerCase().includes(category.toLowerCase())) ||
        category.toLowerCase().includes("general") // Fallback
      ).sort((a, b) => b.rating - a.rating); // Sort highest rating first

      setProviders(filtered);

      // 2. Flash + Maps: Find real nearby places (if loc available)
      if (userLocation) {
        const places = await findNearbyPlaces(category, userLocation.lat, userLocation.lng);
        setMapPlaces(places);
      }

      // 3. Flash + Search: Market Rates
      const analysis = await analyzeMarketRates(category, "my area");
      setMarketAnalysis(analysis);

    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSelectProvider = (provider: ServiceProvider) => {
    setSelectedProvider(provider);
    setView(AppView.PROVIDER_PROFILE);
    // Reset Chat for new provider
    setChatHistory([{
      id: 'init',
      role: 'model',
      text: `Hi! I'm ${provider.name}. I see you're looking for help. How can I assist you today?`,
      timestamp: Date.now()
    }]);
  };

  const handleRequestQuote = () => {
    // Simulate quote generation
    const newQuote: Quote = {
      id: Date.now().toString(),
      providerId: selectedProvider!.id,
      clientId: 'user1',
      serviceDescription: 'Standard Service Request',
      amount: selectedProvider!.hourlyRate * 2, // Assume 2 hours
      status: 'PENDING',
      createdAt: Date.now()
    };
    setActiveQuote(newQuote);
  };

  const handleTopUpSuccess = (amount: number) => {
    setWalletBalance(prev => prev + amount);
  };

  const handleQuoteStatusUpdate = (status: Quote['status']) => {
    if (activeQuote) {
      // If accepting, deduct from wallet
      if (status === 'ACCEPTED_ESCROW' && activeQuote.status === 'PENDING') {
         const totalCost = activeQuote.amount * 1.1; // +10% fee
         setWalletBalance(prev => prev - totalCost);
      }
      setActiveQuote({...activeQuote, status});
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    
    // AI Concierge responding on behalf of provider (Simulated)
    // In a real app, this would be the provider or an AI agent
    const aiResponseText = await getConciergeResponse(
      chatHistory.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
      chatInput
    );

    const modelMsg: ChatMessage = { 
      id: (Date.now() + 1).toString(), 
      role: 'model', 
      text: aiResponseText, 
      timestamp: Date.now() 
    };
    setChatHistory(prev => [...prev, modelMsg]);
  };
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleNavigateToLegal = (docId: string) => {
    setActiveLegalDoc(docId);
    setView(AppView.LEGAL);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={() => setView(AppView.HOME)} 
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <IconSparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              ServeSafe
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-slate-600">
             {/* Become a Pro Button */}
             <button 
              onClick={() => setView(AppView.PROVIDER_ONBOARDING)}
              className="hidden md:flex items-center gap-1 text-slate-500 hover:text-blue-600 transition-colors"
             >
               <IconUserPlus className="w-4 h-4" />
               <span>Become a Pro</span>
             </button>

            <div 
              onClick={() => setIsTopUpModalOpen(true)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full cursor-pointer transition-colors border border-slate-200"
            >
              <IconWallet className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-slate-800">${walletBalance.toFixed(2)}</span>
              <span className="text-xs text-blue-600 font-bold ml-1">+ Top Up</span>
            </div>

            <span className="hidden sm:block hover:text-blue-600 cursor-pointer">My Jobs</span>
            <div className="w-8 h-8 bg-slate-200 rounded-full overflow-hidden cursor-pointer">
                <img src="https://picsum.photos/100/100?random=user" alt="User" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow relative">
        
        {/* HOME VIEW */}
        {view === AppView.HOME && (
          <div className="max-w-4xl mx-auto px-4 py-16 text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
              Find the perfect pro,<br />
              <span className="text-blue-600">securely.</span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
              The only marketplace with AI-powered price checking and automated escrow. 
              Payment is only released when you're 100% happy.
            </p>
            
            <form onSubmit={handleSearch} className="relative max-w-xl mx-auto mb-12">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                <IconSearch className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need? (e.g., 'plumber near me')"
                className="w-full pl-12 pr-4 py-4 rounded-full border border-slate-200 shadow-lg shadow-slate-200/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              />
              <button 
                type="submit"
                disabled={isAiLoading}
                className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full transition-colors disabled:bg-slate-300"
              >
                {isAiLoading ? 'Thinking...' : 'Search'}
              </button>
            </form>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 text-left">
               <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                 <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4"><IconSparkles /></div>
                 <h3 className="font-bold mb-2">AI Market Analysis</h3>
                 <p className="text-slate-500 text-sm">We use Gemini to check real-time market rates so you never overpay.</p>
               </div>
               <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                 <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4"><IconShield className="w-5 h-5"/></div>
                 <h3 className="font-bold mb-2">Escrow Protection</h3>
                 <p className="text-slate-500 text-sm">Funds are held safely and only released when the job is done.</p>
               </div>
               <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                 <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4"><IconWallet className="w-5 h-5"/></div>
                 <h3 className="font-bold mb-2">Secure Wallet</h3>
                 <p className="text-slate-500 text-sm">Load funds easily with Card or Mobile Money and pay instantly.</p>
               </div>
            </div>
          </div>
        )}

        {/* PROVIDER ONBOARDING VIEW */}
        {view === AppView.PROVIDER_ONBOARDING && (
          <ProviderOnboarding onBack={() => setView(AppView.HOME)} />
        )}

        {/* LEGAL VIEW */}
        {view === AppView.LEGAL && (
          <LegalView initialDocId={activeLegalDoc} onClose={() => setView(AppView.HOME)} />
        )}

        {/* SEARCH RESULTS VIEW */}
        {view === AppView.SEARCH_RESULTS && (
          <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Recommended Providers</h2>
                <span className="text-slate-500 text-sm">{providers.length} results</span>
              </div>
              
              {providers.map(provider => (
                <ProviderCard 
                  key={provider.id} 
                  provider={provider} 
                  onSelect={handleSelectProvider} 
                />
              ))}

              {providers.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                  <p className="text-slate-500">No platform providers found for this category.</p>
                  <p className="text-sm text-slate-400 mt-2">Check the map suggestions!</p>
                </div>
              )}
            </div>

            {/* Sidebar: AI Insights */}
            <div className="space-y-6">
              {/* Market Intelligence */}
              {marketAnalysis && (
                <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                  <div className="flex items-center gap-2 mb-3">
                    <IconSparkles className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-indigo-900">Market Rate Insight</h3>
                  </div>
                  <p className="text-sm text-indigo-800 leading-relaxed mb-4">
                    {marketAnalysis.text}
                  </p>
                  <div className="text-xs text-indigo-600">
                    <p className="font-semibold mb-1">Sources:</p>
                    <ul className="list-disc pl-4 space-y-1">
                      {marketAnalysis.sources.slice(0, 3).map((s, i) => (
                        <li key={i}>
                          <a href={s.uri} target="_blank" rel="noreferrer" className="underline hover:text-indigo-900 truncate block">
                            {s.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Map Suggestions */}
              {mapPlaces && mapPlaces.places.length > 0 && (
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <IconMapPin className="w-5 h-5 text-red-500" />
                    <h3 className="font-bold text-slate-900">Popular on Google Maps</h3>
                  </div>
                  <div className="space-y-4">
                    {mapPlaces.places.map((place, i) => (
                      <div key={i} className="border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                        <a href={place.uri} target="_blank" rel="noreferrer" className="font-semibold text-slate-800 hover:text-blue-600 block">
                          {place.title}
                        </a>
                        <p className="text-xs text-slate-500 mt-1">{place.address}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROVIDER PROFILE VIEW */}
        {view === AppView.PROVIDER_PROFILE && selectedProvider && (
          <div className="max-w-5xl mx-auto px-4 py-8">
            <button 
              onClick={() => setView(AppView.SEARCH_RESULTS)}
              className="mb-6 text-slate-500 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
            >
              ← Back to Results
            </button>

            <div className="grid md:grid-cols-3 gap-8 h-[calc(100vh-180px)]">
              {/* Profile Details */}
              <div className="md:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                  <img src={selectedProvider.avatar} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4 border-slate-50" alt="" />
                  <h1 className="text-2xl font-bold text-slate-900">{selectedProvider.name}</h1>
                  <p className="text-slate-500 mb-4">{selectedProvider.role}</p>
                  <div className="flex justify-center gap-4 mb-6">
                    <div className="text-center">
                      <div className="font-bold text-lg">{selectedProvider.rating}</div>
                      <div className="text-xs text-slate-400">Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-lg">{selectedProvider.completedJobs}</div>
                      <div className="text-xs text-slate-400">Jobs</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-lg">${selectedProvider.hourlyRate}</div>
                      <div className="text-xs text-slate-400">Per Hr</div>
                    </div>
                  </div>
                  <button 
                    onClick={handleRequestQuote}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
                  >
                    Request Official Quote
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold mb-3">About</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{selectedProvider.bio}</p>
                  {selectedProvider.location && (
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-sm text-slate-500">
                      <IconMapPin className="w-4 h-4" />
                      <span>{selectedProvider.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Interface */}
              <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                   <div className="flex items-center gap-2">
                     <IconMessage className="w-5 h-5 text-slate-400" />
                     <span className="font-semibold text-slate-700">Message {selectedProvider.name.split(' ')[0]}</span>
                   </div>
                   <div className="flex items-center gap-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                     <IconSparkles className="w-3 h-3" />
                     AI Assisted
                   </div>
                </div>
                
                <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                  {chatHistory.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === 'user' 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-4 bg-white border-t border-slate-100">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                      placeholder="Discuss details or ask for a quote..."
                      className="flex-grow px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button 
                      onClick={sendChatMessage}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer onNavigate={handleNavigateToLegal} />

      {/* Global Support Widget */}
      <SupportWidget />

      {/* Escrow Modal Overlay */}
      {activeQuote && selectedProvider && (
        <EscrowModal 
          quote={activeQuote}
          provider={selectedProvider}
          walletBalance={walletBalance}
          onClose={() => setActiveQuote(null)}
          onUpdateStatus={handleQuoteStatusUpdate}
          onOpenTopUp={() => setIsTopUpModalOpen(true)}
        />
      )}

      {/* Top Up Modal Overlay */}
      {isTopUpModalOpen && (
        <TopUpModal 
          onClose={() => setIsTopUpModalOpen(false)}
          onSuccess={handleTopUpSuccess}
        />
      )}
    </div>
  );
}

export default App;