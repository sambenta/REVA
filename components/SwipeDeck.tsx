import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import PropertyCard from './PropertyCard';
import { Property } from '../types';
import { PROPERTIES } from '../constants';
import { X, Heart, RefreshCw } from 'lucide-react';

interface SwipeDeckProps {
    onMatch: (property: Property) => void;
}

const SwipeDeck: React.FC<SwipeDeckProps> = ({ onMatch }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [properties, setProperties] = useState<Property[]>(PROPERTIES);

    // Reset helper for demo purposes when we run out of cards
    const resetCards = () => {
        setCurrentIndex(0);
    };

    const handleSwipe = (direction: 'left' | 'right') => {
        if (currentIndex >= properties.length) return;

        const currentProp = properties[currentIndex];
        
        if (direction === 'right') {
            onMatch(currentProp);
        }

        // Advance index
        setTimeout(() => {
            setCurrentIndex((prev) => prev + 1);
        }, 200); // Small delay to allow animation to start naturally
    };

    // Render top 2 cards for performance and visual stacking
    const visibleProperties = properties.slice(currentIndex, currentIndex + 2).reverse();

    if (currentIndex >= properties.length) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6">
                <div className="bg-gray-100 p-6 rounded-full mb-6">
                    <RefreshCw size={48} className="text-brand-red" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">No more properties</h2>
                <p className="text-gray-500 mb-8">You've swiped through all available homes in your area.</p>
                <button 
                    onClick={resetCards}
                    className="bg-brand-red text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-red-700 transition-colors"
                >
                    Start Over
                </button>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full flex flex-col items-center">
            <div className="relative w-full max-w-md h-[calc(100vh-160px)]">
                 {visibleProperties.map((property, index) => {
                    // The last element in visibleProperties is the "top" card (index === visibleProperties.length - 1)
                    const isTop = index === visibleProperties.length - 1;
                    return (
                        <PropertyCard 
                            key={property.id} 
                            property={property} 
                            onSwipe={handleSwipe} 
                            isTop={isTop}
                        />
                    );
                })}
            </div>

            {/* Control Buttons - Only visible if there are cards */}
            <div className="absolute bottom-4 w-full max-w-md flex justify-center gap-8 z-20">
                <button 
                    onClick={() => handleSwipe('left')}
                    className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center text-red-500 hover:scale-110 hover:bg-gray-50 transition-all border border-gray-100"
                >
                    <X size={32} strokeWidth={3} />
                </button>
                <button 
                    onClick={() => handleSwipe('right')}
                    className="w-16 h-16 bg-brand-red rounded-full shadow-xl shadow-red-200 flex items-center justify-center text-white hover:scale-110 hover:bg-red-600 transition-all"
                >
                    <Heart size={32} fill="white" />
                </button>
            </div>
        </div>
    );
};

export default SwipeDeck;