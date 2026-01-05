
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

/**
 * Robustly parses JSON from model output, handling potential markdown blocks.
 */
const parseModelJson = (text: string) => {
  try {
    // Attempt direct parse
    return JSON.parse(text);
  } catch (e) {
    // Attempt to extract from markdown code blocks
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      return JSON.parse(match[1].trim());
    }
    throw new Error("Could not parse security report from AI response.");
  }
};

export const analyzeUrl = async (url: string): Promise<AnalysisResult> => {
  // Instantiate inside the function to ensure fresh context/key usage
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Perform a deep security audit on the following URL: ${url}. 
  Examine:
  1. Domain age, registrar reputation, and TLD trustworthiness.
  2. Potential for credential theft or phishing via lookalike strings.
  3. Historical malware distribution patterns associated with this host.
  4. Privacy risks: excessive tracking, fingerprinting, or forced redirects.
  
  Use Google Search to find current security blacklists or user reports about this specific site. 
  Be objective and thorough. If a link is clearly a legitimate big-name service (like google.com), mark it SAFE.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Upgraded to Pro for complex security reasoning
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    const text = response.text || "";
    const data = parseModelJson(text);
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Threat Database Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return {
      ...data,
      url,
      timestamp: new Date().toISOString(),
      groundingSources: sources
    };
  } catch (error) {
    console.error("Security Analysis Error:", error);
    throw new Error("Analysis failed. This might be due to a network error or API limits. Please try again.");
  }
};
