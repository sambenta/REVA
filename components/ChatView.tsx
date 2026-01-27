import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, MapPin, ExternalLink, ChevronDown, ChevronUp, LineChart, Megaphone, Database, Users } from 'lucide-react';
import { ChatMessage, Property } from '../types';
import { startChat, sendMessage, updateContext } from '../services/geminiService';
import AgentNetwork from './AgentNetwork';
import { APP_DOMAIN, AGENT_PERSONAS } from '../constants';

interface ChatViewProps {
    likedProperties: Property[];
}

const ChatView: React.FC<ChatViewProps> = ({ likedProperties }) => {
    // Initialize state with language-aware greeting
    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        const lang = typeof navigator !== 'undefined' ? navigator.language : 'en-US';
        let text = `Hello! Welcome to ${APP_DOMAIN}. I'm REVA. My network of agents is ready to assist you in English, Spanish, or French. We can analyze market value, neighborhood vibes, or specific property details. What's on your mind?`;
        
        if (lang.startsWith('es')) {
            text = `¡Hola! Bienvenido a ${APP_DOMAIN}. Soy REVA. Mi red de agentes está lista para ayudarte en español, inglés o francés. Podemos analizar el valor de mercado, el ambiente del vecindario o detalles específicos de la propiedad. ¿En qué estás pensando?`;
        } else if (lang.startsWith('fr')) {
            text = `Bonjour ! Bienvenue sur ${APP_DOMAIN}. Je suis REVA. Mon réseau d'agents est prêt à vous aider en français, anglais ou espagnol. Nous pouvons analyser la valeur marchande, l'ambiance du quartier ou les détails spécifiques de la propriété. À quoi pensez-vous ?`;
        }

        return [{ 
            id: 'init', 
            role: 'model', 
            text: text 
        }];
    });

    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showNetwork, setShowNetwork] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const prevLikedCount = useRef(likedProperties.length);
    const isFirstMount = useRef(true);

    const SUGGESTIONS = [
        "💰 Investment Potential",
        "🏘️ Neighborhood Vibe",
        "📉 Price History",
        "🏫 Local Schools",
    ];

    const AGENT_CONSULTS = [
        { name: 'Analytics', icon: LineChart, color: '#2A9D8F', persona: AGENT_PERSONAS.ANALYTICS },
        { name: 'Marketing', icon: Megaphone, color: '#E9C46A', persona: AGENT_PERSONAS.MARKETING },
        { name: 'Acquisition', icon: Database, color: '#457B9D', persona: AGENT_PERSONAS.ACQUISITION },
        { name: 'Engagement', icon: Users, color: '#E76F51', persona: AGENT_PERSONAS.ENGAGEMENT },
    ];

    useEffect(() => {
        const init = async () => {
            if (isFirstMount.current) {
                const lang = typeof navigator !== 'undefined' ? navigator.language : 'en-US';
                await startChat(likedProperties, lang);
                isFirstMount.current = false;
            } else if (likedProperties.length !== prevLikedCount.current) {
                await updateContext(likedProperties);
                prevLikedCount.current = likedProperties.length;
            }
        };
        init().catch(console.error);
    }, [likedProperties]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    // Auto-expand network when loading
    useEffect(() => {
        if (isLoading) setShowNetwork(true);
    }, [isLoading]);

    const handleMessageSubmit = async (text: string) => {
        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: text
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const { text: responseText, groundingMetadata } = await sendMessage(text);
            const botMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: responseText,
                groundingMetadata
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'model',
                text: "My connection to the agent network is unstable. Please try again."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAgentConsult = async (agent: typeof AGENT_CONSULTS[0]) => {
        if (isLoading) return;
        const prompt = `Consult with the ${agent.persona} regarding my current matches. What specific domain expertise can they share about these properties right now?`;
        await handleMessageSubmit(prompt);
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        await handleMessageSubmit(input);
    };

    const handleAnalyticsQuery = async () => {
        if (isLoading) return;
        const prompt = "Please ask the Analytics Agent to provide a detailed price history analysis and investment potential for my matched properties.";
        await handleMessageSubmit(prompt);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const renderGrounding = (metadata: any) => {
        if (!metadata?.groundingChunks) return null;
        
        const chunks = metadata.groundingChunks.filter((c: any) => c.web?.uri || c.maps?.uri);

        if (chunks.length === 0) return null;

        return (
            <div className="mt-3 flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                {chunks.map((chunk: any, i: number) => {
                    if (chunk.maps?.uri) {
                         return (
                            <a 
                                key={i} 
                                href={chunk.maps.uri} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md border border-blue-100 hover:bg-blue-100 transition-colors"
                            >
                                <MapPin size={12} />
                                {chunk.maps.title || 'View on Maps'}
                            </a>
                         );
                    }
                    if (chunk.web?.uri) {
                         return (
                            <a 
                                key={i} 
                                href={chunk.web.uri} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="flex items-center gap-1 text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-md border border-gray-200 hover:bg-gray-100 transition-colors"
                            >
                                <ExternalLink size={12} />
                                Source {i + 1}
                            </a>
                         );
                    }
                    return null;
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
            {/* Header with Network Toggle */}
            <div className="bg-white shadow-sm border-b z-10 relative">
                <button 
                    onClick={() => setShowNetwork(!showNetwork)}
                    className="w-full p-3 flex items-center justify-between text-xs font-bold text-gray-500 tracking-wider uppercase bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                    <span>REVA Agent Network</span>
                    {showNetwork ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                
                {/* Animated Network Visualization */}
                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showNetwork ? 'max-h-56 opacity-100' : 'max-h-0 opacity-0'}`}>
                     <AgentNetwork isActive={isLoading} />
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
                {messages.map((msg) => (
                    <div 
                        key={msg.id} 
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex max-w-[90%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-gray-200' : 'bg-brand-dark text-white'}`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className="flex flex-col gap-1">
                                {msg.role === 'model' && (
                                    <span className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-wider ml-1">REVA Orchestrator</span>
                                )}
                                <div 
                                    className={`p-4 rounded-2xl text-sm shadow-sm ${
                                        msg.role === 'user' 
                                            ? 'bg-brand-blue text-white rounded-tr-none' 
                                            : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                                    }`}
                                >
                                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                    {msg.groundingMetadata && renderGrounding(msg.groundingMetadata)}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex max-w-[80%] gap-3">
                            <div className="w-8 h-8 rounded-full bg-brand-dark text-white flex items-center justify-center shrink-0 shadow-sm">
                                <Bot size={16} />
                            </div>
                            <div className="bg-white border border-gray-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex flex-col gap-2">
                                <span className="text-[10px] font-bold text-brand-red uppercase tracking-wider animate-pulse">Synthesizing Agent Insights...</span>
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t pb-8 sm:pb-4 z-20">
                
                {/* Consult Specialist Hub */}
                <div className="mb-3">
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 block ml-1">Consult Specialist</span>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {AGENT_CONSULTS.map((agent) => (
                            <button
                                key={agent.name}
                                onClick={() => handleAgentConsult(agent)}
                                disabled={isLoading}
                                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg transition-all hover:border-gray-300 active:scale-95 disabled:opacity-50 group"
                            >
                                <agent.icon size={12} style={{ color: agent.color }} className="group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold text-gray-600">{agent.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Suggested Prompts */}
                <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar w-full pb-1">
                    {SUGGESTIONS.map((text) => (
                        <button
                            key={text}
                            onClick={() => handleMessageSubmit(text)}
                            disabled={isLoading}
                            className="shrink-0 px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-full text-xs font-semibold shadow-sm hover:border-brand-blue hover:text-brand-blue hover:bg-brand-light/20 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {text}
                        </button>
                    ))}
                </div>

                <div className="flex gap-2 items-end bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-brand-dark/20 transition-all">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask REVA to analyze your matches..."
                        className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 p-2 text-sm outline-none text-gray-800"
                        rows={1}
                    />

                    {/* Analytics Agent Button */}
                    <button 
                        onClick={handleAnalyticsQuery}
                        disabled={isLoading || likedProperties.length === 0}
                        className="p-2 text-brand-dark/70 hover:text-brand-dark hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Get Analytics Report"
                    >
                        <LineChart size={20} />
                    </button>

                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="p-2 bg-brand-dark text-white rounded-lg hover:bg-brand-blue disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatView;