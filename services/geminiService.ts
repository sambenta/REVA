import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';
import { Property } from '../types';

let client: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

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
    const contextMsg = `[System Update] User's liked properties list is now: ${JSON.stringify(likedProperties.map(p => ({ title: p.title, address: p.address })))}.`;
    try {
        await chatSession.sendMessage({ message: contextMsg });
    } catch (e) {
        console.error("Failed to update context", e);
    }
};

export const sendMessage = async (message: string): Promise<{ text: string, groundingMetadata?: any }> => {
    if (!chatSession) {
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

/**
 * Generates a cinematic video tour for a property using Veo.
 */
export const generateVideoTour = async (property: Property, onProgress: (msg: string) => void): Promise<string> => {
    // Create a fresh instance for Veo as per guidelines to ensure correct API key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    onProgress("Initializing cinematic engine...");

    // Convert property image to base64 for the starting frame
    onProgress("Capturing property essence...");
    const imageResponse = await fetch(property.imageUrl);
    const blob = await imageResponse.blob();
    const base64Image = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(blob);
    });

    onProgress("Scouting virtual angles...");
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `A cinematic slow-motion drone tour of this home: ${property.title}. High-end real estate videography, warm sunset lighting, showing off the architecture and the vibe of ${property.address}. Modern, luxurious feel.`,
        image: {
            imageBytes: base64Image,
            mimeType: blob.type
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '9:16'
        }
    });

    const messages = [
        "Rendering cinematic lighting...",
        "Smoothing camera movement...",
        "Applying color grade...",
        "Optimizing 3D textures...",
        "Finalizing the highlight reel..."
    ];
    let msgIndex = 0;

    while (!operation.done) {
        onProgress(messages[msgIndex % messages.length]);
        msgIndex++;
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed - no URI returned");

    onProgress("Polishing the final cut...");
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);
};
