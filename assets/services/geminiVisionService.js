const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

export async function analyzeImageWithGemini(imageBase64, mimeType) {

  const payload = {
    contents: [
      {
        parts: [
          {
            text: `Analyze this disaster image.

Return ONLY valid JSON.

Format:
{
  "detectedDisaster": "",
  "confidence": "",
  "severity": "",
  "visibleHazards": [],
  "recommendedResources": [],
  "safetyAdvice": ""
}`
          },
          {
            inline_data: {
              mime_type: mimeType,
              data: imageBase64
            }
          }
        ]
      }
    ]
  };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Gemini request failed");
    }

    const candidate = data.candidates?.[0];

    if (!candidate) {
      throw new Error("No candidate returned.");
    }

    const part = candidate.content?.parts?.find(p => p.text);

    if (!part) {
      throw new Error("No text returned from Gemini.");
    }

    const cleaned = part.text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);

  } catch (error) {

    console.error("Image Analysis Error:", error);

    return {
      detectedDisaster: "Unknown",
      confidence: "Low",
      severity: "Medium",
      visibleHazards: [],
      recommendedResources: [],
      safetyAdvice: "Unable to analyze the uploaded image. Please contact local emergency services if this is an active emergency."
    };
  }
}