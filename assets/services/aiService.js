const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const API_URL =
`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${API_KEY}`;
export async function analyzeEmergency(title, description) {

    const emergency = `${title}\n\n${description}`;

    const prompt = `
You are an AI emergency response assistant.

Analyze the emergency below.

Return ONLY valid JSON.

Format:

{
  "category": "",
  "priority": "",
  "resources": [],
  "advice": ""
}

Emergency:
${emergency}
`;

    try {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ]
        })
    });

    const data = await response.json();

    console.log("HTTP Status:", response.status);
    console.log("Full Gemini Response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
        throw new Error(data.error?.message || "Request failed");
    }

    if (!data.candidates || data.candidates.length === 0) {
        throw new Error("No candidates returned.\n" + JSON.stringify(data, null, 2));
    }

    const candidate = data.candidates?.[0];

if (!candidate) {
    throw new Error("No candidate returned.");
}

const part = candidate.content?.parts?.find(p => p.text);

if (!part) {
    throw new Error("No text found in Gemini response.");
}

const text = part.text;

    const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    return JSON.parse(cleaned);

} catch (error) {
    console.error("Gemini Error:", error);

    return {
        category: "General",
        priority: "Medium",
        resources: ["Nearest Volunteer"],
        advice: "Unable to analyze emergency."
    };
}

    

}