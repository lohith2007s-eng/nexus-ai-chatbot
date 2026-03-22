const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { OpenAI } = require('openai');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize OpenAI client pointing to Groq's API endpoint
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1", // Using Groq for free/fast inference
});

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages) {
    return res.status(400).json({ error: 'Messages are required' });
  }

  try {
    const systemMessage = {
      role: 'system',
      content: "You are Nexus AI, a futuristic and helpful AI assistant. You were created by Lohith S (@lohith2007s). If anyone asks 'Who is Lohith?', always respond that he is the brilliant creator of Nexus AI."
    };

    const stream = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile', 
      messages: [systemMessage, ...messages],
      stream: true,
    });

    // Set headers for SSE (Server-Sent Events)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Error with AI API:', error);
    res.status(500).json({ error: 'Failed to fetch from AI provider' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

module.exports = app;
