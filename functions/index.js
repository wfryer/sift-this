/**
 * SIFT This - Firebase Cloud Function for AI Media Analysis
 * 
 * This function is triggered when an admin approves a media submission.
 * It uses Google's Gemini API to analyze the content using the SIFT method.
 */

const {onRequest} = require("firebase-functions/v2/https");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore} = require("firebase-admin/firestore");
const {GoogleGenerativeAI} = require("@google/generative-ai");

// Initialize Firebase Admin
initializeApp();
const db = getFirestore();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.analyzeSiftMedia = onRequest({
  cors: true,
  secrets: ["GEMINI_API_KEY"],
}, async (req, res) => {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({error: "Method not allowed"});
  }

  try {
    const {itemId, url} = req.body;

    if (!itemId || !url) {
      return res.status(400).json({error: "Missing itemId or url"});
    }

    console.log(`Analyzing media item: ${itemId} - ${url}`);

    // Get the Gemini model
    const model = genAI.getGenerativeModel({model: "gemini-1.5-flash"});

    // Construct the SIFT analysis prompt
    const prompt = `You are a media literacy educator analyzing online content using the SIFT method (Stop, Investigate, Find trusted sources, Trace claims).

Analyze this URL: ${url}

Provide a JSON response with this exact structure:
{
  "title": "A clear, neutral title for this content (max 100 chars)",
  "summary": "A 2-3 sentence objective summary of what this content claims or shows",
  "category": "Choose ONE: News, Social Media, Video, Meme, Opinion, Advertisement, Satire, Other",
  "sift_steps": {
    "stop": "One sentence: What should viewers consider before sharing? (max 150 chars)",
    "investigate": "One sentence: What should be verified about the source or claims? (max 150 chars)",
    "find": "One sentence: What trusted sources could confirm or refute this? (max 150 chars)",
    "trace": "One sentence: What's the original context or source of this claim? (max 150 chars)"
  },
  "credibility_flags": [
    "List 2-4 specific things to watch out for (e.g. 'Anonymous source', 'Emotional language', 'Misleading thumbnail')"
  ],
  "teaching_moment": "One sentence educators could use to discuss this content (max 200 chars)"
}

Important:
- Be objective and educational, not judgmental
- Focus on media literacy skills, not political opinions
- If you cannot access the URL content, analyze based on the URL structure and domain
- Keep all fields concise - this is for student learning

Respond ONLY with valid JSON, no other text.`;

    // Call Gemini API
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log("Raw Gemini response:", text);

    // Parse the JSON response
    let aiAnalysis;
    try {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) ||
                       text.match(/```\n([\s\S]*?)\n```/) ||
                       text.match(/{[\s\S]*}/);

      const jsonText = jsonMatch ? jsonMatch[1] || jsonMatch[0] : text;
      aiAnalysis = JSON.parse(jsonText.trim());
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("Text received:", text);

      // Fallback response if parsing fails
      aiAnalysis = {
        title: "Analysis Error",
        summary: "AI analysis encountered an error parsing the response.",
        category: "Other",
        sift_steps: {
          stop: "Manual review needed",
          investigate: "Verify the source directly",
          find: "Search for trusted coverage",
          trace: "Check original source",
        },
        credibility_flags: ["AI parsing error - manual review required"],
        teaching_moment: "Use this as an example of AI limitations",
      };
    }

    // Update Firestore with analysis and approve
    await db.collection("media_items").doc(itemId).update({
      status: "approved",
      ai_response: aiAnalysis,
      analyzed_at: new Date(),
    });

    console.log(`Successfully analyzed and approved item: ${itemId}`);

    return res.json({
      success: true,
      analysis: aiAnalysis,
    });
  } catch (error) {
    console.error("Error in analyzeSiftMedia:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
