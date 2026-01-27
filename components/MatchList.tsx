import React, { useState } from 'react';
import { Property } from '../types';
import { MessageCircle, Share2, Video, Sparkles } from 'lucide-react';
import { APP_DOMAIN } from '../constants';
import VideoTourModal from './VideoTourModal';

interface MatchListProps {
    matches: Property[];
    onChatClick: () => void;
}

const MatchList: React.FC<MatchListProps> = ({ matches, onChatClick }) => {
    const [selectedForTour, setSelectedForTour] = useState<Property | null>(null);

    const handleShare = (e: React.MouseEvent, property: Property) => {
        e.stopPropagation();
        const url = `https://${APP_DOMAIN}/property/${property.id}`;
        
        if (navigator.share) {
            navigator.share({
                title: `REVA: ${property.title}`,
                text: `I matched with this home on REVA! ${property.title} - ${property.address}`,
                url: url
            }).catch((err) => console.log('Error sharing', err));
        } else {
            navigator.clipboard.writeText(url);
            alert(`Link copied to clipboard: ${url}`);
        }
    };

    if (matches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle size={32} className="text-gray-400" />
                </div>
                <p className="text-lg font-semibold">No matches yet</p>
                <p className="text-sm">Start swiping to find your dream home!</p>
            </div>
        );
    }

    return (
        <div className="p-4 pb-24">
            <h2 className="text-2xl font-bold text-brand-dark mb-6">Your Matches ({matches.length})</h2>
            <div className="space-y-4">
                {matches.map((property) => (
                    <div key={property.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex h-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="w-32 h-full shrink-0 relative group">
                            <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover" />
                            <button 
                                onClick={() => setSelectedForTour(property)}
                                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold gap-1"
                            >
                                <Video size={20} />
                                AI TOUR
                            </button>
                        </div>
                        <div className="flex-1 p-3 flex flex-col justify-between overflow-hidden">
                            <div className="flex justify-between items-start">
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-bold text-gray-800 truncate">{property.title}</h3>
                                    <p className="text-brand-red font-bold text-sm">${(property.price / 1000).toFixed(0)}k</p>
                                    <p className="text-xs text-gray-500 truncate">{property.address}</p>
                                </div>
                                <button 
                                    onClick={(e) => handleShare(e, property)}
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-brand-light hover:text-brand-blue transition-colors shrink-0"
                                    title="Share"
                                >
                                    <Share2 size={14} />
                                </button>
                            </div>
                            
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setSelectedForTour(property)}
                                    className="flex-1 flex items-center justify-center gap-1.5 text-[10px] font-bold bg-brand-dark text-white py-2 rounded-lg hover:bg-brand-blue transition-all"
                                >
                                    <Sparkles size={12} />
                                    AI TOUR
                                </button>
                                <button 
                                    onClick={onChatClick}
                                    className="flex-1 flex items-center justify-center gap-1.5 text-[10px] font-bold bg-brand-light text-brand-blue py-2 rounded-lg hover:bg-blue-100 transition-all"
                                >
                                    <MessageCircle size={12} />
                                    CONSULT
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <VideoTourModal 
                property={selectedForTour} 
                onClose={() => setSelectedForTour(null)} 
            />
        </div>
    );
};

export default MatchList;
