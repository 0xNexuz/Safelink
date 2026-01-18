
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

export const analyzeUrl = async (url: string): Promise<AnalysisResult> => {
  // Use the standard environment variable per instructions
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Perform a deep security audit on the following URL: ${url}. 
  Evaluate based on:
  1. Domain age and TLD trustworthiness.
  2. Potential for credential theft or phishing.
  3. Malicious pattern matching and suspicious redirects.
  
  Utilize Google Search to check if this URL or its host is listed in any active security blacklists.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Security core failed to return an analysis.");

    const data = JSON.parse(text);
    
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
    
    // Explicit 429 handling for the "Resource Exhausted" error in your screenshot
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error("The security network is currently at capacity (Rate Limit). Please wait 60 seconds and try again.");
    }
    
    throw new Error(error instanceof Error ? error.message : "Security analysis failed. Please try again later.");
  }
};
