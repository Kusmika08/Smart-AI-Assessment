import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'fake-key-for-local-testing');

app.post('/api/generate-assessment', async (req, res) => {
  const { topic, difficulty, numQuestions } = req.body;

  if (!topic || !difficulty || !numQuestions) {
    return res.status(400).json({ error: 'Missing required fields: topic, difficulty, numQuestions' });
  }

  try {

    const prompt = `You are an expert educator. Generate an assessment on the topic: "${topic}".
Difficulty level: ${difficulty}.
Number of questions: ${numQuestions}.
The assessment should include multiple-choice questions.
Return ONLY a valid JSON array of objects. Each object should have:
  "id": unique string or number,
  "question": the question text,
  "options": an array of 4 string options,
  "correctOptionIndex": the integer index (0-3) of the correct option.
Do not include any formatting or markdown tags like \`\`\`json, just the pure JSON array.`;

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    console.log("Raw API Response:", responseText);

    try {
      // Find JSON array in the response string (basic cleaning if needed)
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const assessmentData = JSON.parse(cleanJsonStr);
      res.json(assessmentData);
    } catch (parseError) {
      console.error('Failed to parse Gemini response as JSON:', parseError);
      res.status(500).json({ error: 'Failed to generate a valid assessment format.', rawResponse: responseText });
    }

  } catch (error) {
    console.error('Gemini API Error, falling back to mock data:', error.message);
    // Fallback Mock Data
    const mockData = [];
    for (let i = 0; i < numQuestions; i++) {
      mockData.push({
        id: `mock-${i}`,
        question: `(Mocked) What is a key concept in ${topic}?`,
        options: ["Correct Option", "Wrong Option 1", "Wrong Option 2", "Wrong Option 3"],
        correctOptionIndex: 0
      });
    }
    return res.json(mockData);
  }
});

app.post('/api/evaluate-assessment', async (req, res) => {
  const { questions, userAnswers } = req.body;

  if (!questions || !userAnswers) {
    return res.status(400).json({ error: 'Missing questions or userAnswers' });
  }

  try {

    const prompt = `You are an expert educator reviewing a student's assessment.
Here are the questions and the student's selected options:
${JSON.stringify({ questions, userAnswers })}

Evaluate the performance. Provide a JSON object with:
  "score": integer (out of total questions),
  "total": integer (total questions),
  "feedback": general feedback string,
  "detailedFeedback": array of objects containing { "questionId": string, "isCorrect": boolean, "explanation": "why it is correct or incorrect" }
Return ONLY pure JSON. No markdown blocks.`;

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    try {
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const evaluationData = JSON.parse(cleanJsonStr);
      res.json(evaluationData);
    } catch (parseError) {
      console.error('Failed to parse evaluation response as JSON:', parseError);
      res.status(500).json({ error: 'Failed to evaluate the assessment.', rawResponse: responseText });
    }

  } catch (error) {
    console.error('Gemini API Error, falling back to mock data:', error.message);
    const mockFeedback = questions.map((q, idx) => ({
      questionId: String(q.id),
      isCorrect: String(userAnswers[q.id || idx]) === String(q.correctOptionIndex),
      explanation: "(Mocked) The AI evaluation service is currently unavailable. This is a fallback response."
    }));
    
    let score = mockFeedback.filter(f => f.isCorrect).length;
    
    return res.json({
      score,
      total: questions.length,
      feedback: "This is a mock evaluation because the AI service API key was rejected.",
      detailedFeedback: mockFeedback
    });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
