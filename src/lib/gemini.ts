import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface RelatedKeyword {
  keyword: string;
  volume: "High" | "Medium" | "Low";
  competition: "High" | "Medium" | "Low";
}

export interface SEOPackage {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  thumbnailIdeas: string[];
  relatedKeywords: RelatedKeyword[];
  uploadTime: {
    suggestion: string;
    reasoning: string;
  };
}

export async function generateSEOPackage(topic: string): Promise<SEOPackage> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a complete YouTube SEO package for the topic: "${topic}"`,
    config: {
      systemInstruction: `You are an expert YouTube SEO strategist. 
      Generate a high-quality SEO package including:
      1. A highly clickable title (55-70 chars).
      2. A professional description (150-250 words) with a hook.
      3. At least 20 relevant tags.
      4. 5-10 hashtags.
      5. 3 thumbnail text ideas (2-5 words each).
      6. 5-8 related keywords with estimated search volume and competition levels.
      7. Best upload time in EST for a USA audience with reasoning.
      
      Ensure the tone matches the topic. Avoid fake clickbait.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          hashtags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          thumbnailIdeas: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          relatedKeywords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                keyword: { type: Type.STRING },
                volume: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                competition: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
              },
              required: ["keyword", "volume", "competition"]
            }
          },
          uploadTime: {
            type: Type.OBJECT,
            properties: {
              suggestion: { type: Type.STRING },
              reasoning: { type: Type.STRING }
            },
            required: ["suggestion", "reasoning"]
          }
        },
        required: ["title", "description", "tags", "hashtags", "thumbnailIdeas", "relatedKeywords", "uploadTime"]
      }
    }
  });

  return JSON.parse(response.text);
}
