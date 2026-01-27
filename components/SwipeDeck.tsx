import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PropertyCard from './PropertyCard';
import { Property } from '../types';
import { PROPERTIES } from '../constants';
import { X, Heart, RefreshCw, SlidersHorizontal, Check } from 'lucide-react';

interface SwipeDeckProps {
    onMatch: (property: Property) => void;
    initialPropertyId?: string;
}

const SwipeDeck: React.FC<SwipeDeckProps> = ({ onMatch, initialPropertyId }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showFilters, setShowFilters] = useState(false);
    
    // Filter State
    const [filters, setFilters] = useState({
        maxPrice: 3000000,
        minBeds: 0,
        minBaths: 0
    });

    // Helper to get filtered sorted list
    const getFilteredList = (currentFilters: typeof filters) => {
        let filtered = PROPERTIES.filter(p => 
            p.price <= currentFilters.maxPrice && 
            p.beds >= currentFilters.minBeds && 
            p.baths >= currentFilters.minBaths
        );

        // If initialPropertyId exists and matches filters (or we want to force it), handle priority
        if (initialPropertyId) {
            const targetIndex = filtered.findIndex(p => p.id === initialPropertyId);
            if (targetIndex !== -1) {
                const target = filtered[targetIndex];
                const others = filtered.filter(p => p.id !== initialPropertyId);
                return [target, ...others];
            } else {
                // If the deep-linked property doesn't match filters, do we show it? 
                // Let's decide to include it only if it matches filters to avoid confusion,
                // OR check if it exists in raw PROPERTIES and force it in.
                // For now, standard filter behavior: if it's filtered out, it's gone.
            }
        }
        return filtered;
    };

    const [properties, setProperties] = useState<Property[]>(() => getFilteredList(filters));

    const handleApplyFilters = () => {
        const newList = getFilteredList(filters);
        setProperties(newList);
        setCurrentIndex(0);
        setShowFilters(false);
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
        }, 200); 
    };

    // Render top 2 cards
    const visibleProperties = properties.slice(currentIndex, currentIndex + 2).reverse();

    // Format price for slider display
    const formatPrice = (price: number) => {
        if (price >= 1000000) return `$${(price / 1000000).toFixed(1)}M`;
        return `$${(price / 1000).toFixed(0)}k`;
    };

    const renderEmptyState = () => (
        <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6">
            <div className="bg-gray-100 p-6 rounded-full mb-6">
                <RefreshCw size={48} className="text-brand-red" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No properties found</h2>
            <p className="text-gray-500 mb-8">Try adjusting your filters to see more homes.</p>
            <div className="flex gap-4">
                <button 
                    onClick={() => {
                        setFilters({ maxPrice: 3000000, minBeds: 0, minBaths: 0 });
                        setTimeout(() => handleApplyFilters(), 0); // Hack to ensure state updates before applying
                    }}
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-full font-bold shadow-md hover:bg-gray-300 transition-colors"
                >
                    Clear Filters
                </button>
                <button 
                    onClick={() => {
                        // Simply restart the current deck
                        setCurrentIndex(0);
                    }}
                    className="bg-brand-red text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-red-700 transition-colors"
                >
                    Start Over
                </button>
            </div>
        </div>
    );

    return (
        <div className="relative w-full h-full flex flex-col items-center">
            {/* Filter Toggle Button */}
            <div className="absolute top-0 right-0 z-20">
                <button 
                    onClick={() => setShowFilters(true)}
                    className="bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-md border border-gray-100 text-gray-600 hover:text-brand-blue transition-colors"
                >
                    <SlidersHorizontal size={20} />
                </button>
            </div>

            {/* Filter Overlay */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div 
                        initial={{ opacity: 0, y: "100%" }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md rounded-3xl p-6 flex flex-col shadow-2xl"
                    >
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800">Filters</h2>
                            <button onClick={() => setShowFilters(false)} className="p-2 bg-gray-100 rounded-full text-gray-500">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-8 flex-1">
                            {/* Price Filter */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="font-semibold text-gray-700">Max Price</label>
                                    <span className="text-brand-blue font-bold">{formatPrice(filters.maxPrice)}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="500000" 
                                    max="3000000" 
                                    step="100000" 
                                    value={filters.maxPrice}
                                    onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-red"
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                    <span>$500k</span>
                                    <span>$3M+</span>
                                </div>
                            </div>

                            {/* Bedrooms Filter */}
                            <div>
                                <label className="font-semibold text-gray-700 mb-3 block">Bedrooms</label>
                                <div className="flex gap-2">
                                    {[0, 1, 2, 3, 4].map((num) => (
                                        <button
                                            key={num}
                                            onClick={() => setFilters({...filters, minBeds: num})}
                                            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                                                filters.minBeds === num 
                                                    ? 'bg-brand-dark text-white shadow-lg scale-105' 
                                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                            }`}
                                        >
                                            {num === 0 ? "Any" : `${num}+`}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Bathrooms Filter */}
                            <div>
                                <label className="font-semibold text-gray-700 mb-3 block">Bathrooms</label>
                                <div className="flex gap-2">
                                    {[0, 1, 2, 3].map((num) => (
                                        <button
                                            key={num}
                                            onClick={() => setFilters({...filters, minBaths: num})}
                                            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                                                filters.minBaths === num 
                                                    ? 'bg-brand-dark text-white shadow-lg scale-105' 
                                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                            }`}
                                        >
                                            {num === 0 ? "Any" : `${num}+`}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleApplyFilters}
                            className="w-full bg-brand-red text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 mt-4"
                        >
                            <Check size={20} />
                            Show {getFilteredList(filters).length} Homes
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="relative w-full max-w-md h-[calc(100vh-160px)]">
                 {currentIndex >= properties.length ? renderEmptyState() : visibleProperties.map((property, index) => {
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
            {currentIndex < properties.length && (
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
            )}
        </div>
    );
};

export default SwipeDeck;