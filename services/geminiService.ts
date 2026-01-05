
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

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
  const prompt = `Perform a comprehensive security analysis on the following URL: ${url}. 
  Investigate:
  1. Domain reputation and history.
  2. Potential for phishing (lookalike domains).
  3. TLD (Top Level Domain) risk level.
  4. Known malware distribution history.
  5. Tracking scripts and aggressive data harvesting.
  6. URL structure suspiciousness (excessive subdomains, obfuscation).
  
  Use Google Search to find any public blacklists, security reports, or community warnings about this specific link or its parent domain.`;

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

    const data = JSON.parse(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Security Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return {
      ...data,
      url,
      timestamp: new Date().toISOString(),
      groundingSources: sources
    };
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to analyze URL. Please check your connection and try again.");
  }
};
