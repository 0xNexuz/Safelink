
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel } from "../types";

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskLevel: {
      type: Type.STRING,
      description: "The overall risk level: SAFE, LOW, MEDIUM, HIGH, or CRITICAL",
    },
    score: {
      type: Type.NUMBER,
      description: "Safety score from 0 (deadly) to 100 (perfectly safe)",
    },
    summary: {
      type: Type.STRING,
      description: "A concise executive summary of the URL's safety profile",
    },
    threats: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific threats identified (e.g., Phishing, Malware, Data Harvesting)",
    },
    metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          status: { type: Type.STRING, description: "passed, failed, or warning" },
          details: { type: Type.STRING }
        },
        required: ["label", "status", "details"]
      },
      description: "Security metrics like SSL status, Domain Age, TLD Reputation, Redirect loops"
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Actionable advice for the user"
    }
  },
  required: ["riskLevel", "score", "summary", "threats", "metrics", "recommendations"]
};

const parseModelJson = (text: string) => {
  if (!text) throw new Error("Empty response from security model.");
  try {
    const cleaned = text.replace(/```json\n?/, '').replace(/\n?```/, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (innerError) {
        throw new Error("Could not parse security report format.");
      }
    }
    throw new Error("Invalid report format received from AI.");
  }
};

export const analyzeUrl = async (url: string): Promise<AnalysisResult> => {
  const apiKey = (import.meta as any).env?.VITE_API_KEY || (process.env as any).API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure VITE_API_KEY is set in Vercel.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `Perform a deep security audit on the following URL: ${url}. 
  Check:
  1. Domain trustworthiness and TLD reputation.
  2. Potential phishing or lookalike strings.
  3. Malware patterns or suspicious redirect chains.
  4. Privacy risks.
  
  Use Google Search to see if this link appears in any current security blacklists or user reports.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Switched to Flash for better rate limits
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No analysis content returned.");

    const data = parseModelJson(text);
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Security Database Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return {
      ...data,
      url,
      timestamp: new Date().toISOString(),
      groundingSources: sources
    };
  } catch (error: any) {
    console.error("Security Analysis Error:", error);
    
    // Check for rate limit errors (Code 429)
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error("API Rate limit reached. Please wait a moment before trying again.");
    }
    
    throw new Error(error instanceof Error ? error.message : "Security analysis failed.");
  }
};
