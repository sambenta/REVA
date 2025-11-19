import { GoogleGenAI, ChatSession } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';
import { Property } from '../types';

let client: GoogleGenAI | null = null;
let chatSession: ChatSession | null = null;

export const initializeGemini = () => {
    if (!process.env.API_KEY) {
        console.error("API Key is missing");
        return;
    }
    client = new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const startChat = async (likedProperties: Property[], userLocale: string = 'en-US') => {
    if (!client) initializeGemini();
    if (!client) throw new Error("Gemini client not initialized");

    // If a session already exists, we don't want to hard reset it,
    // but we do want to inform the model if the context has changed.
    // This is handled by `updateContext` calling logic in the component,
    // or we can lazily handle it.
    // For this implementation, startChat ensures a session exists.
    if (chatSession) {
        return;
    }

    const likedContext = likedProperties.length > 0 
        ? `The user has liked the following properties: ${JSON.stringify(likedProperties.map(p => ({ title: p.title, price: p.price, features: p.tags, location: p.address })))}.`
        : "The user has not matched with any properties yet.";

    const fullInstruction = `${SYSTEM_INSTRUCTION} \n\n Context: ${likedContext} \n User Locale: ${userLocale}`;

    chatSession = client.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: fullInstruction,
            tools: [{ googleMaps: {} }]
        }
    });
};

export const updateContext = async (likedProperties: Property[]) => {
    if (!chatSession) {
        await startChat(likedProperties);
        return;
    }
    // Send a passive message to update model's context about matches
    // We wrap this so the user doesn't see it as their own message in the UI (handled by UI filtering if needed, 
    // but here we rely on the model just accepting it). 
    // To keep it clean, we can just assume the model is smart enough to handle "System Note"
    const contextMsg = `[System Update] User's liked properties list is now: ${JSON.stringify(likedProperties.map(p => ({ title: p.title, address: p.address })))}.`;
    try {
        await chatSession.sendMessage({ message: contextMsg });
    } catch (e) {
        console.error("Failed to update context", e);
    }
};

export const sendMessage = async (message: string): Promise<{ text: string, groundingMetadata?: any }> => {
    if (!chatSession) {
         // Lazy init fallback
         await startChat([]);
    }
    if (!chatSession) throw new Error("Chat session could not be started");

    const response = await chatSession.sendMessage({
        message: message
    });

    return {
        text: response.text || "I'm having trouble connecting to the network right now.",
        groundingMetadata: response.candidates?.[0]?.groundingMetadata
    };
};