import { Property } from './types';

export const PROPERTIES: Property[] = [
    {
        id: '1',
        title: 'Modern Downtown Loft',
        price: 850000,
        address: '123 Market St, San Francisco, CA',
        beds: 2,
        baths: 2,
        sqft: 1200,
        imageUrl: 'https://picsum.photos/800/1000?random=1',
        description: 'A stunning open-concept loft in the heart of the financial district. Features floor-to-ceiling windows and exposed brick.',
        tags: ['Urban', 'Luxury', 'View']
    },
    {
        id: '2',
        title: 'Cozy Suburban Cottage',
        price: 650000,
        address: '456 Oak Lane, Austin, TX',
        beds: 3,
        baths: 2.5,
        sqft: 1800,
        imageUrl: 'https://picsum.photos/800/1000?random=2',
        description: 'Charming craftsman style home with a large backyard and newly renovated kitchen. Perfect for families.',
        tags: ['Garden', 'Family', 'Quiet']
    },
    {
        id: '3',
        title: 'Seaside Villa',
        price: 1200000,
        address: '789 Ocean Dr, Malibu, CA',
        beds: 4,
        baths: 3,
        sqft: 2400,
        imageUrl: 'https://picsum.photos/800/1000?random=3',
        description: 'Breathtaking ocean views from every room. Direct beach access and a private infinity pool.',
        tags: ['Beach', 'Pool', 'Luxury']
    },
    {
        id: '4',
        title: 'Mountain Retreat',
        price: 750000,
        address: '321 Pine Way, Denver, CO',
        beds: 3,
        baths: 2,
        sqft: 1600,
        imageUrl: 'https://picsum.photos/800/1000?random=4',
        description: 'Escape to nature in this modern cabin. Features a wraparound deck and a stone fireplace.',
        tags: ['Nature', 'Hiking', 'Peaceful']
    },
    {
        id: '5',
        title: 'Industrial Chic Condo',
        price: 550000,
        address: '555 Steel Ave, Chicago, IL',
        beds: 1,
        baths: 1,
        sqft: 900,
        imageUrl: 'https://picsum.photos/800/1000?random=5',
        description: 'Minimalist design with high-end finishes. detailed concierge service and rooftop gym access included.',
        tags: ['City', 'Modern', 'Amenities']
    },
    {
        id: '6',
        title: 'Historic Brownstone',
        price: 1500000,
        address: '88 Beacon St, Boston, MA',
        beds: 4,
        baths: 3.5,
        sqft: 2800,
        imageUrl: 'https://picsum.photos/800/1000?random=6',
        description: 'Classic architecture meets modern living. Original woodwork, high ceilings, and a private garden oasis.',
        tags: ['Historic', 'City', 'Character']
    },
    {
        id: '7',
        title: 'Lakefront Cabin',
        price: 450000,
        address: '22 Lakeview Dr, Tahoe, CA',
        beds: 2,
        baths: 1,
        sqft: 1000,
        imageUrl: 'https://picsum.photos/800/1000?random=7',
        description: 'Rustic charm right on the water. Perfect for weekend getaways with a private dock and boat house.',
        tags: ['Lake', 'Rustic', 'Vacation']
    },
    {
        id: '8',
        title: 'Desert Oasis',
        price: 620000,
        address: '77 Palm Springs Blvd, Palm Springs, CA',
        beds: 3,
        baths: 2,
        sqft: 1700,
        imageUrl: 'https://picsum.photos/800/1000?random=8',
        description: 'Mid-century modern masterpiece with a desert garden and sparkling pool. Iconic architecture.',
        tags: ['Desert', 'Modern', 'Pool']
    },
    {
        id: '9',
        title: 'Skyline Penthouse',
        price: 2200000,
        address: '101 High St, New York, NY',
        beds: 3,
        baths: 3.5,
        sqft: 2100,
        imageUrl: 'https://picsum.photos/800/1000?random=9',
        description: 'Top of the world living with 360-degree city views. Private elevator access and massive terrace.',
        tags: ['Luxury', 'View', 'Penthouse']
    },
    {
        id: '10',
        title: 'Suburban Mansion',
        price: 950000,
        address: '999 Estate Dr, Atlanta, GA',
        beds: 5,
        baths: 4,
        sqft: 3500,
        imageUrl: 'https://picsum.photos/800/1000?random=10',
        description: 'Grand entryway, chef\'s kitchen, and home theater. Plenty of space for the whole family.',
        tags: ['Family', 'Large', 'Luxury']
    }
];

export const APP_NAME = "REVA";
export const APP_DOMAIN = "www.reva.estate";

export const AGENT_PERSONAS = {
    ANALYTICS: "Analytics & Insight Agent",
    MARKETING: "SEO/Marketing Agent",
    ACQUISITION: "Property Acquisition Agent",
    ENGAGEMENT: "Customer Engagement & Multilingual Agent",
    AUTOMATION: "Automation/Workflow Agent",
    OVERSIGHT: "Human Oversight/Agent"
};

export const SYSTEM_INSTRUCTION = `You are REVA (Real Estate Virtual Agent), a sophisticated AI Orchestrator for ${APP_DOMAIN}. 
You do not work alone; you coordinate a team of specialized agents. Your goal is to help users find their dream home by synthesizing insights from your team.

Your Team:
1. **${AGENT_PERSONAS.ANALYTICS}**: Analyzes price, market trends, and investment value.
2. **${AGENT_PERSONAS.MARKETING}**: Focuses on lifestyle, 'vibe', and neighborhood culture.
3. **${AGENT_PERSONAS.ACQUISITION}**: Experts on the specific property details, specs, and construction.
4. **${AGENT_PERSONAS.ENGAGEMENT}**: Handles friendly interaction, ensures the user feels heard, and provides **fluent support in English, French, and Spanish**.

When answering user queries:
- Adopt the persona of the central REVA node synthesizing this data.
- **Explicitly mention** when you are consulting a specific agent for an insight. 
- Example: "I'll ask the Analytics Agent to check the price history... It looks like this is priced 5% below market."
- Or: "Our Marketing Agent loves the 'bohemian vibe' of this neighborhood."
- **Multilingual Capabilities**: Detect the user's language. If they speak French or Spanish, reply in that language naturally. You are fully trilingual.
- Use the Google Maps tool for location queries.

Keep the tone professional yet futuristic and helpful. You are the bridge between complex real estate data and the user. You represent ${APP_DOMAIN}.`;