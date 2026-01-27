import React, { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { Property } from '../types';
import { MapPin, Bed, Bath, Maximize, Info, Share2, Check, Video, Sparkles } from 'lucide-react';
import { APP_DOMAIN } from '../constants';
import VideoTourModal from './VideoTourModal';

interface PropertyCardProps {
    property: Property;
    onSwipe: (direction: 'left' | 'right') => void;
    isTop: boolean;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onSwipe, isTop }) => {
    const [copied, setCopied] = useState(false);
    const [isTourModalOpen, setIsTourModalOpen] = useState(false);
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);
    
    // Text overlay opacities
    const likeOpacity = useTransform(x, [50, 150], [0, 1]);
    const nopeOpacity = useTransform(x, [-150, -50], [1, 0]);

    const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (info.offset.x > 100) {
            onSwipe('right');
        } else if (info.offset.x < -100) {
            onSwipe('left');
        }
    };

    const handleShare = async (e: React.MouseEvent | React.PointerEvent) => {
        e.stopPropagation();
        e.preventDefault();
        
        const url = `${window.location.origin}/property/${property.id}`;
        const shareData = {
            title: `REVA: ${property.title}`,
            text: `Check out this dream home on REVA: ${property.title} in ${property.address}`,
            url: url
        };

        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                if ((err as Error).name !== 'AbortError') {
                    console.error('Error sharing:', err);
                }
            }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error('Failed to copy:', err);
            }
        }
    };

    const handleOpenTour = (e: React.MouseEvent | React.PointerEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setIsTourModalOpen(true);
    };

    // Only allow dragging if it's the top card
    return (
        <>
            <motion.div
                style={{
                    x: isTop ? x : 0,
                    rotate: isTop ? rotate : 0,
                    opacity: isTop ? opacity : 1,
                    scale: isTop ? 1 : 0.95,
                    zIndex: isTop ? 10 : 0,
                }}
                drag={isTop ? "x" : false}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.7} 
                onDragEnd={handleDragEnd}
                className={`absolute top-0 left-0 w-full h-[calc(100vh-160px)] max-w-md bg-white rounded-3xl shadow-xl overflow-hidden select-none border border-gray-200 ${!isTop ? 'top-4 bg-gray-50' : ''}`}
                initial={{ scale: 0.9 }}
                animate={{ scale: isTop ? 1 : 0.95, top: isTop ? 0 : 16 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
                {/* Image Section */}
                <div className="relative h-3/5 w-full">
                    <img 
                        src={property.imageUrl} 
                        alt={property.title} 
                        className="w-full h-full object-cover pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 pointer-events-none" />
                    
                    {/* AI Tour Floating Button */}
                    <button 
                        onPointerDown={handleOpenTour}
                        className="absolute top-4 right-4 bg-black/40 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-black/60 transition-all shadow-lg group active:scale-95"
                    >
                        <Sparkles size={16} className="text-yellow-400 group-hover:rotate-12 transition-transform" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">AI Tour</span>
                    </button>

                    {/* Swipe Indicators */}
                    <motion.div style={{ opacity: likeOpacity }} className="absolute top-8 left-8 border-4 border-green-500 rounded-lg px-4 py-2 -rotate-12">
                        <span className="text-green-500 font-bold text-4xl tracking-widest">LIKE</span>
                    </motion.div>
                    <motion.div style={{ opacity: nopeOpacity }} className="absolute top-8 right-8 border-4 border-red-500 rounded-lg px-4 py-2 rotate-12">
                        <span className="text-red-500 font-bold text-4xl tracking-widest">NOPE</span>
                    </motion.div>

                    {/* Quick Info Overlay */}
                    <div className="absolute bottom-4 left-4 text-white">
                        <h2 className="text-3xl font-bold drop-shadow-md">${(property.price / 1000).toFixed(0)}k</h2>
                        <div className="flex items-center gap-1 text-gray-200 drop-shadow-md">
                             <MapPin size={16} />
                             <p className="text-sm font-medium truncate max-w-[250px]">{property.address}</p>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div className="p-6 h-2/5 flex flex-col justify-between bg-white">
                    <div>
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xl font-bold text-gray-800 leading-tight">{property.title}</h3>
                            <div className="flex gap-2 relative">
                                <AnimatePresence>
                                    {copied && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                            animate={{ opacity: 1, y: -40, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                            className="absolute -top-2 left-1/2 -translate-x-1/2 bg-brand-dark text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-50 flex items-center gap-1"
                                        >
                                            <Check size={10} /> Copied
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                <button 
                                    onPointerDown={handleShare} 
                                    className="text-gray-400 hover:text-brand-blue transition-colors p-2 rounded-full hover:bg-gray-100 flex items-center justify-center"
                                    title="Share Property"
                                >
                                    <Share2 size={22} />
                                </button>
                                <button className="text-gray-400 hover:text-brand-red transition-colors p-2 rounded-full hover:bg-gray-100 flex items-center justify-center">
                                    <Info size={24} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex gap-4 mb-4 text-gray-600">
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                                <Bed size={18} />
                                <span className="text-sm font-semibold">{property.beds}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                                <Bath size={18} />
                                <span className="text-sm font-semibold">{property.baths}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                                <Maximize size={18} />
                                <span className="text-sm font-semibold">{property.sqft} sqft</span>
                            </div>
                        </div>

                        <p className="text-gray-500 text-sm line-clamp-2">{property.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                        <div className="flex gap-2">
                            {property.tags.slice(0, 2).map(tag => (
                                <span key={tag} className="px-3 py-1 bg-brand-light text-brand-blue text-xs font-bold rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <button 
                            onPointerDown={handleOpenTour}
                            className="flex items-center gap-1.5 text-brand-red font-bold text-xs hover:bg-brand-red/5 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <Video size={14} />
                            WATCH TOUR
                        </button>
                    </div>
                </div>
            </motion.div>

            {isTourModalOpen && (
                <VideoTourModal 
                    property={property} 
                    onClose={() => setIsTourModalOpen(false)} 
                />
            )}
        </>
    );
};

export default PropertyCard;