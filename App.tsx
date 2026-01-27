import React, { useState } from 'react';
import { Home, MessageSquare, Heart, User } from 'lucide-react';
import SwipeDeck from './components/SwipeDeck';
import MatchList from './components/MatchList';
import ChatView from './components/ChatView';
import { Property, ViewState } from './types';
import { APP_DOMAIN } from './constants';

const App = () => {
    const [view, setView] = useState<ViewState>(ViewState.SWIPE);
    const [matches, setMatches] = useState<Property[]>([]);

    // Handle deep linking: Check for /property/:id in the URL
    // If found, we pass this ID to SwipeDeck to ensure it shows up first.
    const [initialPropertyId] = useState<string | undefined>(() => {
        if (typeof window !== 'undefined') {
            const path = window.location.pathname;
            // Matches /property/123 or property/123
            const match = path.match(/\/property\/([\w-]+)/);
            return match ? match[1] : undefined;
        }
        return undefined;
    });

    const handleMatch = (property: Property) => {
        // Prevent duplicates
        setMatches(prev => {
            if (prev.find(p => p.id === property.id)) return prev;
            return [...prev, property];
        });
    };

    const handleNavClick = (newView: ViewState) => {
        setView(newView);
    };

    return (
        <div className="relative h-[100dvh] bg-gray-100 w-full max-w-md mx-auto shadow-2xl overflow-hidden flex flex-col font-sans">
            {/* Top Bar */}
            <div className="h-16 bg-white flex items-center justify-between shadow-sm z-30 px-6 shrink-0 relative">
                <button 
                    onClick={() => handleNavClick(ViewState.SWIPE)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none"
                    title={`Home - ${APP_DOMAIN}`}
                >
                    <div className="bg-brand-dark p-1.5 rounded-lg shadow-sm">
                        <span className="text-white font-bold text-xs">REVA.ESTATE</span>
                    </div>
                    <h1 className="text-xl font-extrabold tracking-tight text-brand-dark">Orchestrator</h1>
                </button>
                <div 
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-200 transition-colors"
                    onClick={() => handleNavClick(ViewState.PROFILE)}
                >
                   <User size={16} />
                </div>
            </div>

            {/* Main Content Area */}
            {/* We use display:none logic instead of conditional rendering to keep Chat state alive */}
            <main className="flex-1 relative overflow-hidden bg-gray-50">
                
                <div className={`absolute inset-0 w-full h-full ${view === ViewState.SWIPE ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                    <div className="h-full p-4 overflow-hidden flex flex-col items-center justify-center">
                         <SwipeDeck onMatch={handleMatch} initialPropertyId={initialPropertyId} />
                    </div>
                </div>

                <div className={`absolute inset-0 w-full h-full bg-gray-50 overflow-y-auto no-scrollbar ${view === ViewState.MATCHES ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                    <MatchList matches={matches} onChatClick={() => setView(ViewState.CHAT)} />
                </div>

                <div className={`absolute inset-0 w-full h-full bg-gray-50 ${view === ViewState.CHAT ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                     <ChatView likedProperties={matches} />
                </div>

                <div className={`absolute inset-0 w-full h-full bg-gray-50 ${view === ViewState.PROFILE ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                        <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden border-4 border-white shadow-md">
                            <img src="https://picsum.photos/200" alt="User" className="w-full h-full object-cover" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">Sam Benta</h2>
                        <p className="text-gray-500 mb-1">Aspiring Homeowner</p>
                        <a href={`https://${APP_DOMAIN}`} target="_blank" rel="noreferrer" className="text-xs text-brand-blue mb-6 hover:underline font-medium block">{APP_DOMAIN}</a>
                        
                        <div className="w-full space-y-3">
                            <div className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center border border-gray-100">
                                <span className="text-sm font-medium text-gray-600">Budget</span>
                                <span className="text-brand-blue font-bold text-lg">$850k</span>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center border border-gray-100">
                                <span className="text-sm font-medium text-gray-600">Search Area</span>
                                <span className="text-brand-blue font-bold">San Francisco</span>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center border border-gray-100">
                                <span className="text-sm font-medium text-gray-600">Pre-approved</span>
                                <span className="text-green-500 font-bold flex items-center gap-1">Yes <span className="w-2 h-2 rounded-full bg-green-500"></span></span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Bottom Navigation */}
            <nav className="h-20 bg-white border-t border-gray-200 flex justify-around items-center px-2 pb-2 z-40 shrink-0">
                <button 
                    onClick={() => handleNavClick(ViewState.SWIPE)}
                    className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 ${view === ViewState.SWIPE ? 'text-brand-red -translate-y-2' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                    <Home size={24} strokeWidth={view === ViewState.SWIPE ? 3 : 2} />
                    <span className={`text-[10px] font-medium mt-1 ${view === ViewState.SWIPE ? 'opacity-100' : 'opacity-70'}`}>Discover</span>
                </button>
                
                <button 
                    onClick={() => handleNavClick(ViewState.MATCHES)}
                    className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 ${view === ViewState.MATCHES ? 'text-brand-red -translate-y-2' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                    <div className="relative">
                        <Heart size={24} strokeWidth={view === ViewState.MATCHES ? 3 : 2} />
                        {matches.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand-red rounded-full border-2 border-white animate-bounce"></span>
                        )}
                    </div>
                    <span className={`text-[10px] font-medium mt-1 ${view === ViewState.MATCHES ? 'opacity-100' : 'opacity-70'}`}>Matches</span>
                </button>

                <button 
                    onClick={() => handleNavClick(ViewState.CHAT)}
                    className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 ${view === ViewState.CHAT ? 'text-brand-red -translate-y-2' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                    <MessageSquare size={24} strokeWidth={view === ViewState.CHAT ? 3 : 2} />
                    <span className={`text-[10px] font-medium mt-1 ${view === ViewState.CHAT ? 'opacity-100' : 'opacity-70'}`}>AIGENT</span>
                </button>
            </nav>
        </div>
    );
};

export default App;