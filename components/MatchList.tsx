import React from 'react';
import { Property } from '../types';
import { MessageCircle, Trash2, ChevronRight } from 'lucide-react';

interface MatchListProps {
    matches: Property[];
    onChatClick: () => void;
}

const MatchList: React.FC<MatchListProps> = ({ matches, onChatClick }) => {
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
                    <div key={property.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex h-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="w-32 h-full shrink-0">
                            <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 p-3 flex flex-col justify-between">
                            <div>
                                <h3 className="font-bold text-gray-800 truncate">{property.title}</h3>
                                <p className="text-brand-red font-bold text-sm">${(property.price / 1000).toFixed(0)}k</p>
                                <p className="text-xs text-gray-500 truncate">{property.address}</p>
                            </div>
                            <div className="flex justify-end gap-2">
                                <button 
                                    onClick={onChatClick}
                                    className="flex items-center gap-1 text-xs font-medium bg-brand-light text-brand-blue px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                                >
                                    <MessageCircle size={12} />
                                    Ask REVA
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MatchList;