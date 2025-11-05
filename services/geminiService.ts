import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = "gemini-2.5-pro";

export const generateSolution = async (problem: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `You are an expert mathematician. Solve the following math problem. Provide a detailed, step-by-step proof or solution. Your response MUST be a valid JSON object with a single key "steps", which is an array of strings. Each string in the array should be a concise but complete step in the solution. Do not include any explanation outside of the JSON structure. Problem: "${problem}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["steps"],
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result.steps && Array.isArray(result.steps)) {
      return result.steps;
    } else {
      throw new Error("Invalid response format from Gemini API.");
    }
  } catch (error) {
    console.error("Error generating solution:", error);
    throw new Error("Failed to communicate with the Gemini API for solution generation.");
  }
};

interface VerificationResult {
  verified: boolean;
  comment: string;
  leanCode: string;
}

export const verifyStep = async (
  problem: string,
  precedingSteps: string[],
  currentStep: string
): Promise<VerificationResult> => {
  try {
    const prompt = `You are a formal verification engine expert specializing in the Lean4 proof assistant. Your task is to rigorously verify a single step of a mathematical proof.
1.  Translate the natural language "Step to Verify" into a formal Lean4 theorem, definition, or declaration, given the "Original Problem" and "Preceding Steps" as context.
2.  Critically analyze if this Lean4 statement is a logically sound deduction from the preceding steps.
3.  Your response MUST be a valid JSON object with three keys:
    - "verified": A boolean. True if the step is logically sound and translatable to a provable Lean4 statement, false otherwise.
    - "comment": A brief, one-sentence explanation of your reasoning.
    - "leanCode": A string containing the formal Lean4 code you generated for the step.

Original Problem: "${problem}"
Preceding Steps: ${JSON.stringify(precedingSteps)}
Step to Verify: "${currentStep}"`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verified: { type: Type.BOOLEAN },
            comment: { type: Type.STRING },
            leanCode: { type: Type.STRING },
          },
          required: ["verified", "comment", "leanCode"],
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    return {
      verified: result.verified,
      comment: result.comment,
      leanCode: result.leanCode
    };

  } catch (error) {
    console.error("Error verifying step:", error);
    throw new Error("Failed to communicate with the Gemini API for step verification.");
  }
};