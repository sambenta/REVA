import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, LineChart, Users, ShieldCheck, Cpu, Megaphone } from 'lucide-react';

interface AgentNetworkProps {
    isActive: boolean;
}

interface AgentDef {
    id: string;
    icon: React.ElementType;
    color: string;
    angle: number;
    label: string;
    description: string;
}

const AgentNode: React.FC<{ 
    agent: AgentDef; 
    delay: number; 
    isActive: boolean; 
    onHover: (agent: AgentDef | null) => void;
}> = ({ agent, delay, isActive, onHover }) => {
    const { icon: Icon, color, angle } = agent;
    // Calculate position on a circle
    const radius = 70; // px
    const rad = (angle * Math.PI) / 180;
    const x = Math.cos(rad) * radius;
    const y = Math.sin(rad) * radius;

    return (
        <motion.div 
            className="absolute cursor-pointer group touch-manipulation"
            initial={{ x, y, scale: 0.8, opacity: 0.6 }}
            animate={{ 
                scale: isActive ? [1, 1.1, 1] : 0.8,
                opacity: isActive ? 1 : 0.8,
                boxShadow: isActive ? `0 0 15px ${color}` : "none"
            }}
            whileHover={{ scale: 1.2, opacity: 1, zIndex: 50 }}
            transition={{ 
                duration: 2, 
                repeat: isActive ? Infinity : 0, 
                delay: delay 
            }}
            style={{ left: '50%', top: '50%', marginLeft: x - 16, marginTop: y - 16 }}
            onMouseEnter={() => onHover(agent)}
            onMouseLeave={() => onHover(null)}
            onTap={() => onHover(agent)}
        >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white z-10 relative shadow-lg border border-white/20`} style={{ backgroundColor: color }}>
                <Icon size={14} />
            </div>
            
            {/* Connecting Line to Center */}
            <div className="absolute top-1/2 left-1/2 w-20 h-[1px] bg-gray-300 -z-10 origin-left group-hover:bg-gray-400 group-hover:h-[1.5px] transition-all" 
                 style={{ 
                     width: radius, 
                     transform: `rotate(${angle + 180}deg)`,
                     opacity: 0.3
                 }} 
            />
            
            {isActive && (
                 <motion.div 
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full z-0"
                    style={{ backgroundColor: color }}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{ x: -x, y: -y, opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity, delay: delay }}
                 />
            )}
        </motion.div>
    );
};

const AgentNetwork: React.FC<AgentNetworkProps> = ({ isActive }) => {
    const [hoveredAgent, setHoveredAgent] = useState<AgentDef | null>(null);

    const agents: AgentDef[] = [
        { id: 'acq', icon: Database, color: '#457B9D', angle: 0, label: 'Acquisition', description: 'Gather property data' }, // Right
        { id: 'analytics', icon: LineChart, color: '#2A9D8F', angle: 60, label: 'Analytics', description: 'Analyze user behavior' },
        { id: 'oversight', icon: ShieldCheck, color: '#264653', angle: 120, label: 'Oversight', description: 'Ensure AI alignment' },
        { id: 'marketing', icon: Megaphone, color: '#E9C46A', angle: 180, label: 'Marketing', description: 'Create content' }, // Left
        { id: 'workflow', icon: Cpu, color: '#F4A261', angle: 240, label: 'Automation', description: 'Orchestrate processes' },
        { id: 'engagement', icon: Users, color: '#E76F51', angle: 300, label: 'Engagement', description: 'User interaction & Languages (ES/FR)' },
    ];

    return (
        <div className="relative w-full h-56 bg-gray-50 overflow-hidden border-b border-gray-200 flex items-center justify-center">
             <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"></div>
            
            {/* Description Overlay */}
            <AnimatePresence>
                {hoveredAgent && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-4 left-0 right-0 flex justify-center z-30 pointer-events-none"
                    >
                        <div className="bg-white/95 backdrop-blur-sm border border-gray-200 shadow-lg px-4 py-2 rounded-xl flex flex-col items-center gap-0.5 max-w-[250px] text-center">
                             <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: hoveredAgent.color }}></div>
                                <span className="text-xs font-bold text-gray-800 uppercase tracking-wide">{hoveredAgent.label}</span>
                             </div>
                            <span className="text-[10px] text-gray-500 leading-tight">{hoveredAgent.description}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Center REVA Node */}
            <motion.div 
                className="relative z-20 w-16 h-16 rounded-full bg-brand-dark flex items-center justify-center shadow-xl border-4 border-white"
                animate={{ 
                    scale: isActive ? [1, 1.05, 1] : 1,
                    boxShadow: isActive ? "0 0 25px rgba(29, 53, 87, 0.5)" : "0 0 0px rgba(0,0,0,0)"
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
            >
                <div className="text-white font-black text-xs tracking-wider">REVA</div>
                {isActive && !hoveredAgent && (
                    <div className="absolute -bottom-8 whitespace-nowrap text-[10px] font-mono text-brand-dark font-bold animate-pulse bg-white/50 px-2 rounded-full backdrop-blur-sm">
                        ORCHESTRATING...
                    </div>
                )}
            </motion.div>

            {/* Satellite Agents */}
            {agents.map((agent, index) => (
                <AgentNode 
                    key={agent.id}
                    agent={agent}
                    delay={index * 0.1}
                    isActive={isActive}
                    onHover={setHoveredAgent}
                />
            ))}
        </div>
    );
};

export default AgentNetwork;