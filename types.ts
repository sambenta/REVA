export interface Property {
    id: string;
    title: string;
    price: number;
    address: string;
    beds: number;
    baths: number;
    sqft: number;
    imageUrl: string;
    description: string;
    tags: string[];
}

export enum ViewState {
    SWIPE = 'SWIPE',
    MATCHES = 'MATCHES',
    CHAT = 'CHAT',
    PROFILE = 'PROFILE'
}

export interface Match {
    property: Property;
    timestamp: number;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    isTyping?: boolean;
    groundingMetadata?: any;
}