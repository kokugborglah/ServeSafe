import { GoogleGenAI, Type } from "@google/genai";
import { MarketAnalysisResult, MapResult, GroundingSource, MapPlace } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// 1. Fast categorization using Flash-Lite
export const categorizeServiceRequest = async (query: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite-preview-02-05', // Using latest preview as per best practices for speed/cost
      contents: `Categorize this service request into a single short category name (e.g., Plumbing, Electrical, Cleaning, Legal). Request: "${query}"`,
    });
    return response.text?.trim() || "General";
  } catch (error) {
    console.error("Error categorizing:", error);
    return "General";
  }
};

// 2. Market Rate Analysis using Google Search Grounding (Flash)
export const analyzeMarketRates = async (serviceType: string, location: string): Promise<MarketAnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `What is the current average price range for ${serviceType} services in ${location}? Please provide a concise summary of rates.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "Could not analyze market rates.";
    
    // Extract sources safely
    const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter(c => c.web?.uri && c.web?.title)
      .map(c => ({ title: c.web!.title!, uri: c.web!.uri! })) || [];
      
    // Deduplicate sources based on URI
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return { text, sources: uniqueSources };
  } catch (error) {
    console.error("Error analyzing market:", error);
    return { text: "Market analysis unavailable.", sources: [] };
  }
};

// 3. Find Nearby Business using Google Maps Grounding (Flash)
export const findNearbyPlaces = async (query: string, lat: number, lng: number): Promise<MapResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find highly rated ${query} providers near this location. List 3 top recommendations.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const text = response.text || "No nearby places found.";
    
    // Extract map chunks
    const places: MapPlace[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter(c => c.maps?.uri && c.maps?.title)
      .map(c => ({ 
        title: c.maps!.title!, 
        uri: c.maps!.uri!,
        address: "See map for details" // Maps grounding sometimes returns simplified data
      })) || [];

    return { text, places };

  } catch (error) {
    console.error("Error finding places:", error);
    return { text: "Unable to find nearby places.", places: [] };
  }
};

// 4. Advanced Concierge Chat (Pro)
export const getConciergeResponse = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history,
      config: {
        systemInstruction: "You are the ServeSafe Concierge. Help users find services and draft quotes. IMPORTANT FINANCIAL CONTEXT: The platform charges a 10% fee to the client and deducts a 10% fee from the provider. When discussing prices with CLIENTS, quote the 'Total Price' (Base + Client Fee). When explaining to PROVIDERS, explain that the Client sees a higher price that includes both fees. Be helpful, professional, and concise.",
      }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting right now. Please try again.";
  }
};

// 5. Customer Support Agent (Flash)
export const getSupportResponse = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', // Fast for support interactions
      history: history,
      config: {
        systemInstruction: "You are the Customer Support Agent for ServeSafe. Help users with account issues, wallet payments, escrow disputes, and general platform questions. Be polite, professional, and empathetic. If a user has a serious dispute requiring human intervention, advise them to use the WhatsApp support channel. The platform uses Paystack for payments.",
      }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Support chat error:", error);
    return "I'm having trouble connecting to support right now. Please try using our WhatsApp channel.";
  }
};

// 6. Provider Profile Generator (Flash)
export const generateProviderProfile = async (role: string): Promise<{ bio: string; skills: string[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a professional, trustworthy bio (max 50 words) and a list of 5 specific, high-value technical skills for a "${role}" operating in the Ghanaian market. Ensure skills are concise (1-3 words). Return strictly valid JSON format: { "bio": "...", "skills": ["...", "..."] }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    
    // Fallback validation
    if (!parsed.bio || !Array.isArray(parsed.skills)) throw new Error("Invalid format");
    
    return parsed;
  } catch (error) {
    console.error("Profile generation error:", error);
    return { bio: `Professional ${role} with extensive experience. Dedicated to quality service and customer satisfaction.`, skills: ["Professional", "Reliable", "Skilled", "Experienced", "Certified"] };
  }
};