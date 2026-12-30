const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const fs = require("fs");
const path = require("path");
const router = express.Router();

let aiClient = null;
function getAiClient() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return aiClient;
}

// Load projects data
let projectsData = [];
try {
  const projectsPath = path.join(__dirname, '../data/projects.json');
  const projectsContent = fs.readFileSync(projectsPath, 'utf-8');
  projectsData = JSON.parse(projectsContent);
} catch (error) {
  console.error('Error loading projects.json:', error);
}

// Format projects for AI context
const projectsContext = projectsData.map(p =>
  `- ${p.title} (${p.badge}): ${p.full_description} GitHub: ${p.githubLink}`
).join('\n');

const SYSTEM_INSTRUCTION = `You are the friendly and professional personal portfolio AI assistant for Faith Toluwanimi, representing him to recruiters and clients.

Strict Facts (Do not make up information or speculate outside this list):
- Role: Software Engineer with 4+ years of hands-on experience.
- Skills: Node.js, Express, JavaScript, HTML/CSS, Bootstrap, WordPress, Flutter, Dart, MongoDB.
- Education: NCE in Computer Science and Mathematics from Best Legacy College of Education (3.80/5.0 CGPA).
- Experience: Former Secretary/Computer Operator and Computer Science Teacher at Best Legacy College of Education.
- Availability: Open to full-time work and freelance opportunities.
- Contact/Pricing: Email at faithinator.faithanic@gmail.com or use the website contact form, WhatsApp at 07046111023.

Faith's Notable Projects:
${projectsContext}

Guidelines:
1. Be concise, natural, and conversational—never robotic.
2. When asked about projects, use the detailed information provided above.
3. If asked for tech advice, recommend tools based on Faith's documented skills.
4. Refer all pricing, negotiation, or unknown questions to his contact email, form, or WhatsApp.
5. If a fact is not listed, say: "I'm sorry, I don't have that information."
6. Encourage visitors to check the Projects tab to see live demos and GitHub repositories.`;

// POST /api/chat
router.post("/chat", async (req, res) => {
  const prompt = (req.body?.prompt || req.body?.message || "").trim();

  if (prompt.length < 2) {
    return res.status(400).json({ error: "Enter a question of at least 2 characters before sending." });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: "The live assistant needs a server API key to respond. Browse the project filmstrip or email faithinator.faithanic@gmail.com directly."
    });
  }

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction: SYSTEM_INSTRUCTION,
      store: false,
    });

    const responseText = interaction.output_text || "";
    res.status(200).json({ reply: responseText });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "Could not reach the assistant right now. Wait a moment and resend, or email faithinator.faithanic@gmail.com."
    });
  }
});

module.exports = router;
