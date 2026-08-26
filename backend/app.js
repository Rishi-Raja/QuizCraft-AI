const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const {GoogleGenAI} = require('@google/genai');
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY
})

app.post('/api/quize', async(req,res) => {
    const {topic, number, level, mode} = req.body;
    const prompt = `
Generate ${number} multiple-choice questions
for a mock test.

Topic: ${topic}
Difficulty: ${level}
medium: ${mode}

Rules:
- Each question must have exactly 4 options.
- Only one option should be correct.
- Questions must be relevant to the selected topic.
- Match the requested difficulty.
- Do not repeat questions.
- Include a short explanation for the correct answer.

Return ONLY valid JSON in this format:

[
  {
    "question": "Question here",
    "options": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "correctAnswer": 0,
    "explanation": "Explanation here"
  }
]
`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt
        })
        if(!response) {
            res.status(400).json({
                message: 'Some Error Occur',
            })
        }
        console.log(response.text);
        
        return res.status(200).json(response.text);
    } catch (error) {
        return res.status(400).json({
            message: "Some Error Occur",
        })
    }
    
})
app.listen(PORT, () => {
    console.log('Server Running at PORT, ', PORT);
})
