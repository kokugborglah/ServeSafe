import React, { useState, useEffect, useRef } from 'react';
import { 
  AppView, 
  ServiceProvider, 
  Quote, 
  ChatMessage, 
  MarketAnalysisResult, 
  MapResult,
  AppNotification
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
  IconUserPlus,
  IconBell,
  IconBank,
  CATEGORIES
} from './constants';
import ProviderCard from './components/ProviderCard';
import EscrowModal from './components/EscrowModal';
import TopUpModal from './components/TopUpModal';
import ProviderOnboarding from './components/ProviderOnboarding';
import ProviderDashboard from './components/ProviderDashboard';
import SupportWidget from './components/SupportWidget';
import Footer from './components/Footer';
import LegalView from './components/LegalView';
import NotificationToast from './components/NotificationToast';

function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [providers, setProviders] = useState<ServiceProvider[]>(MOCK_PROVIDERS);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  
  // Filter State
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');
  
  // Wallet & Earnings State
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [providerEarnings, setProviderEarnings] = useState<number>(0);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);

  // Quote State
  const [activeQuote, setActiveQuote] = useState<Quote | null>(null);
  
  // AI State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [marketAnalysis, setMarketAnalysis] = useState<MarketAnalysisResult | null>(null);
  const [mapPlaces, setMapPlaces] = useState<MapResult | null>(null);
  
  // Chat State
  const [allChats, setAllChats] = useState<Record<string, ChatMessage[]>>({});
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Legal Doc State
  const [activeLegalDoc, setActiveLegalDoc] = useState<string>('faq');

  // Notification State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    // Get location on mount for maps grounding
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.log("Location denied, defaulting to SF", err)
    );
  }, []);

  const addNotification = (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, title, message, type, timestamp: Date.now() }]);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleCategoryClick = (categoryName: string) => {
    setSearchQuery(categoryName);
    performSearch(categoryName);
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsAiLoading(true);
    setView(AppView.SEARCH_RESULTS);
    setMarketAnalysis(null);
    setMapPlaces(null);
    setShowVerifiedOnly(false); 
    // We don't reset locationFilter here to allow refining search within a location

    try {
      // 1. Flash-Lite: Categorize
      const category = await categorizeServiceRequest(query);
      
      // Filter mock providers (basic simulation logic)
      // In a real app, the backend would handle this
      // Note: The provider list logic here is just checking for role/skills match
      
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
      addNotification("Search Error", "Could not complete search. Please try again.", "error");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const handleSelectProvider = (provider: ServiceProvider) => {
    setSelectedProvider(provider);
    setView(AppView.PROVIDER_PROFILE);
    
    // Load existing chat or start new
    if (!allChats[provider.id]) {
        setAllChats(prev => ({
            ...prev,
            [provider.id]: [{
                id: 'init',
                role: 'model',
                text: `Hi! I'm ${provider.name}. I see you're looking for help. How can I assist you today?`,
                timestamp: Date.now()
            }]
        }));
    }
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
    addNotification("Quote Generated", "Review the details to proceed with escrow.", "info");
  };

  const handleTopUpSuccess = (amount: number) => {
    setWalletBalance(prev => prev + amount);
    addNotification("Wallet Funded", `Successfully added GHS ${amount.toFixed(2)} to your wallet.`, "success");
  };

  const handleWithdrawSuccess = (amount: number) => {
      setProviderEarnings(prev => prev - amount);
      addNotification("Withdrawal Initiated", `GHS ${amount.toFixed(2)} is being transferred to your account.`, "success");
  };

  const handleQuoteStatusUpdate = (status: Quote['status']) => {
    if (activeQuote) {
      // If accepting, deduct from wallet
      if (status === 'ACCEPTED_ESCROW' && activeQuote.status === 'PENDING') {
         const totalCost = activeQuote.amount * 1.1; // +10% fee
         setWalletBalance(prev => prev - totalCost);
         addNotification("Payment Secured", "Funds are now held safely in Escrow.", "success");
      } else if (status === 'WORK_COMPLETED') {
         addNotification("Work Completed", "Provider has marked the job as done. Please review.", "info");
      } else if (status === 'FUNDS_RELEASED') {
         // Calculate Net Provider Payout (Base - 10%)
         const netPayout = activeQuote.amount * 0.9;
         setProviderEarnings(prev => prev + netPayout);
         addNotification("Funds Released", "Payment has been sent to the provider. Job closed.", "success");
      }
      setActiveQuote({...activeQuote, status});
    }
  };

  const handleRateService = (rating: number, comment: string) => {
    if (selectedProvider) {
      // Update provider stats in real-time
      setProviders(prevProviders => prevProviders.map(p => {
        if (p.id === selectedProvider.id) {
          const newCount = p.completedJobs + 1;
          // Calculate new average rating: ((oldAvg * oldcount) + newRating) / newCount
          const newRating = ((p.rating * p.completedJobs) + rating) / newCount;
          return {
            ...p,
            completedJobs: newCount,
            rating: parseFloat(newRating.toFixed(1))
          };
        }
        return p;
      }));

      // Also update selected provider view if open
      setSelectedProvider(prev => prev ? ({
          ...prev,
          completedJobs: prev.completedJobs + 1,
          rating: parseFloat((((prev.rating * prev.completedJobs) + rating) / (prev.completedJobs + 1)).toFixed(1))
      }) : null);
    }
    
    addNotification("Review Submitted", `Thank you for rating ${selectedProvider?.name}.`, "success");
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !selectedProvider) return;
    
    const providerId = selectedProvider.id;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, timestamp: Date.now() };
    
    // Update state immediately for UI
    setAllChats(prev => ({
        ...prev,
        [providerId]: [...(prev[providerId] || []), userMsg]
    }));
    
    setChatInput('');
    
    // AI Concierge responding on behalf of provider (Simulated)
    try {
      const currentHistory = allChats[providerId] || [];
      const historyForAi = currentHistory.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      
      const aiResponseText = await getConciergeResponse(
        [...historyForAi, { role: 'user', parts: [{ text: userMsg.text }]}], 
        userMsg.text
      );

      const modelMsg: ChatMessage = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: aiResponseText, 
        timestamp: Date.now() 
      };

      setAllChats(prev => ({
          ...prev,
          [providerId]: [...(prev[providerId] || []), modelMsg]
      }));
      
      addNotification("New Message", `Message from ${selectedProvider.name.split(' ')[0]}`, "info");
    } catch (e) {
      addNotification("Error", "Could not send message.", "error");
    }
  };
  
  // Scroll to bottom of chat
  useEffect(() => {
      if (selectedProvider && view === AppView.PROVIDER_PROFILE) {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
  }, [allChats, selectedProvider, view]);

  const handleNavigateToLegal = (docId: string) => {
    setActiveLegalDoc(docId);
    setView(AppView.LEGAL);
    window.scrollTo(0, 0);
  };

  // Derived list for display with Filters
  const displayedProviders = providers.filter(p => {
    const matchesVerified = !showVerifiedOnly || p.verified;
    const matchesLocation = !locationFilter || (p.location && p.location.toLowerCase().includes(locationFilter.toLowerCase()));
    
    // Basic search filtering if a query exists
    const queryLower = searchQuery.toLowerCase();
    const matchesQuery = !searchQuery || 
                         p.role.toLowerCase().includes(queryLower) || 
                         p.skills.some(s => s.toLowerCase().includes(queryLower));

    return matchesVerified && matchesLocation && matchesQuery;
  });

  const activeChatMessages = selectedProvider ? (allChats[selectedProvider.id] || []) : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <NotificationToast notifications={notifications} onDismiss={removeNotification} />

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
             {/* Provider Links */}
             <div className="hidden md:flex items-center gap-3 border-r border-slate-200 pr-4">
                <button 
                  onClick={() => setView(AppView.PROVIDER_ONBOARDING)}
                  className="flex items-center gap-1 text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <IconUserPlus className="w-4 h-4" />
                  <span>Become a Pro</span>
                </button>
                <button 
                  onClick={() => setView(AppView.PROVIDER_DASHBOARD)}
                  className="flex items-center gap-1 text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <IconBank className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>
             </div>

            <div 
              onClick={() => setIsTopUpModalOpen(true)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full cursor-pointer transition-colors border border-slate-200"
            >
              <IconWallet className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-slate-800">GHS {walletBalance.toFixed(2)}</span>
              <span className="text-xs text-blue-600 font-bold ml-1">+ Top Up</span>
            </div>

            <div className="relative cursor-pointer hover:text-blue-600">
              <IconBell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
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
            
            <form onSubmit={handleSearch} className="relative max-w-xl mx-auto mb-8">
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

            {/* Category Navigation */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm hover:shadow-md hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-2"
                >
                  <span>{cat.icon}</span>
                  <span className="font-medium">{cat.name}</span>
                </button>
              ))}
            </div>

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

        {/* PROVIDER DASHBOARD VIEW */}
        {view === AppView.PROVIDER_DASHBOARD && (
           <ProviderDashboard 
             earningsBalance={providerEarnings}
             onWithdraw={handleWithdrawSuccess}
             onBack={() => setView(AppView.HOME)}
           />
        )}

        {/* LEGAL VIEW */}
        {view === AppView.LEGAL && (
          <LegalView initialDocId={activeLegalDoc} onClose={() => setView(AppView.HOME)} />
        )}

        {/* SEARCH RESULTS VIEW */}
        {view === AppView.SEARCH_RESULTS && (
          <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                   <h2 className="text-2xl font-bold text-slate-900">Recommended Providers</h2>
                   <span className="text-slate-500 text-sm">
                     Showing {displayedProviders.length} results
                   </span>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Location Filter */}
                    <div className="relative">
                       <IconMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                       <input 
                        type="text"
                        placeholder="Filter by city..."
                        value={locationFilter}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="pl-9 pr-3 py-2 rounded-full border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 w-32 sm:w-auto"
                       />
                    </div>

                    {/* Verified Filter Toggle */}
                    <label className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all cursor-pointer select-none ${showVerifiedOnly ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                      <span className={`text-sm font-medium ${showVerifiedOnly ? 'text-blue-700' : 'text-slate-600'}`}>Verified</span>
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          checked={showVerifiedOnly} 
                          onChange={(e) => setShowVerifiedOnly(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                      </div>
                      {showVerifiedOnly && <IconShield className="w-4 h-4 text-blue-600" />}
                    </label>
                </div>
              </div>
              
              {displayedProviders.map(provider => (
                <ProviderCard 
                  key={provider.id} 
                  provider={provider} 
                  onSelect={handleSelectProvider} 
                />
              ))}

              {displayedProviders.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                  <p className="text-slate-500">No providers found matching your filters.</p>
                  <p className="text-sm text-slate-400 mt-2">Try turning off the "Verified Only" filter or clearing the location.</p>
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
                      <div className="font-bold text-lg">GHS {selectedProvider.hourlyRate}</div>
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
                  {activeChatMessages.map((msg) => (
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
          onRateService={handleRateService}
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