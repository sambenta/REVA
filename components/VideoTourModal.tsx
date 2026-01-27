import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Property } from '../types';
import { X, Play, Video, Loader2, Sparkles, AlertCircle, ExternalLink } from 'lucide-react';
import { generateVideoTour } from '../services/geminiService';

interface VideoTourModalProps {
    property: Property | null;
    onClose: () => void;
}

const VideoTourModal: React.FC<VideoTourModalProps> = ({ property, onClose }) => {
    const [status, setStatus] = useState<'idle' | 'checking-key' | 'generating' | 'ready' | 'error'>('idle');
    const [progressMsg, setProgressMsg] = useState("");
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const checkKeyAndStart = async () => {
        setStatus('checking-key');
        // Check for paid API key selection via AI Studio extensions
        const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
        
        if (!hasKey) {
            try {
                await (window as any).aistudio?.openSelectKey();
                // Proceed assuming selection was successful as per guidelines (mitigate race condition)
            } catch (e) {
                setStatus('error');
                setError("Please select a valid paid API key to use cinematic features.");
                return;
            }
        }

        startGeneration();
    };

    const startGeneration = async () => {
        if (!property) return;
        setStatus('generating');
        try {
            const url = await generateVideoTour(property, setProgressMsg);
            setVideoUrl(url);
            setStatus('ready');
        } catch (e: any) {
            console.error(e);
            setStatus('error');
            if (e.message?.includes("Requested entity was not found")) {
                setError("API Key verification failed. Please re-select your paid API key.");
                await (window as any).aistudio?.openSelectKey();
            } else {
                setError("Cinematic engine encountered an error. Please try again.");
            }
        }
    };

    if (!property) return null;

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            >
                <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[500px]"
                >
                    {/* Header */}
                    <div className="p-4 border-b flex justify-between items-center bg-white/50 sticky top-0 z-10">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-brand-dark flex items-center justify-center text-white">
                                <Video size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-800">AI Cinematic Tour</h3>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Powered by Veo</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <X size={20} className="text-gray-400" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                        {status === 'idle' && (
                            <div className="space-y-6">
                                <div className="w-20 h-20 bg-brand-light rounded-full flex items-center justify-center mx-auto text-brand-blue animate-pulse">
                                    <Sparkles size={40} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 mb-2">Create a Virtual Tour</h2>
                                    <p className="text-sm text-gray-500">
                                        REVA will generate a cinematic high-definition highlight reel for <b>{property.title}</b>.
                                    </p>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-xl text-[11px] text-blue-600 text-left border border-blue-100">
                                    <p className="font-bold mb-1">Note:</p>
                                    This feature requires a paid API key from a billing-enabled Google Cloud project. 
                                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline ml-1 inline-flex items-center gap-0.5">
                                        View Docs <ExternalLink size={10} />
                                    </a>
                                </div>
                                <button 
                                    onClick={checkKeyAndStart}
                                    className="w-full py-4 bg-brand-dark text-white rounded-2xl font-bold shadow-lg hover:bg-brand-blue transition-all flex items-center justify-center gap-2 group"
                                >
                                    <Play size={18} className="group-hover:scale-110 transition-transform" />
                                    Generate AI Tour
                                </button>
                            </div>
                        )}

                        {status === 'checking-key' && (
                            <div className="flex flex-col items-center gap-4">
                                <Loader2 size={48} className="text-brand-blue animate-spin" />
                                <p className="text-lg font-bold text-gray-800">Verifying Credentials...</p>
                            </div>
                        )}

                        {status === 'generating' && (
                            <div className="space-y-8 w-full">
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full border-4 border-gray-100 border-t-brand-blue animate-spin mx-auto" />
                                    <Video size={24} className="absolute inset-0 m-auto text-brand-blue animate-pulse" />
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-gray-800 animate-pulse">{progressMsg}</p>
                                    <p className="text-xs text-gray-400 mt-2">This usually takes about 1-2 minutes.</p>
                                </div>
                                <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div 
                                        className="h-full bg-brand-blue"
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 120, ease: "linear" }}
                                    />
                                </div>
                            </div>
                        )}

                        {status === 'ready' && videoUrl && (
                            <div className="w-full space-y-4">
                                <div className="aspect-[9/16] w-full bg-black rounded-2xl overflow-hidden shadow-2xl relative">
                                    <video 
                                        src={videoUrl} 
                                        controls 
                                        autoPlay 
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <button 
                                    onClick={onClose}
                                    className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                                >
                                    Close Tour
                                </button>
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="space-y-6">
                                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
                                    <AlertCircle size={32} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-800 mb-1">Generation Failed</h2>
                                    <p className="text-sm text-gray-500">{error}</p>
                                </div>
                                <button 
                                    onClick={checkKeyAndStart}
                                    className="px-6 py-2 bg-brand-dark text-white rounded-xl font-bold text-sm"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default VideoTourModal;
