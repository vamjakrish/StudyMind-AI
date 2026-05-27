const axios = require('axios');

const AI_MODEL = 'llama-3.3-70b-versatile';

const callAI = async (prompt, systemPrompt = '') => {

  try {

    const response = await axios.post(
      `${process.env.GROK_API_URL}/chat/completions`,
      {
        model: AI_MODEL,

        messages: [
          ...(systemPrompt
            ? [{ role: 'system', content: systemPrompt }]
            : []),

          {
            role: 'user',
            content: prompt
          }
        ],

        max_tokens: 4000,
        temperature: 0.7
      },

      {
        headers: {
          Authorization: `Bearer ${process.env.GROK_API_KEY}`,
          'Content-Type': 'application/json'
        },

        timeout: 60000
      }
    );

    return response.data.choices[0].message.content;

  } catch (error) {

    console.log('\n========== AI ERROR ==========');

    console.log('STATUS:', error.response?.status);

    console.log(
      'DATA:',
      JSON.stringify(error.response?.data, null, 2)
    );

    console.log('MESSAGE:', error.message);

    console.log('==============================\n');

    throw new Error(
      JSON.stringify(error.response?.data || error.message)
    );
  }
};

const generateSummary = async (
  text,
  mode = 'detailed'
) => {

  const modes = {
    beginner:
      'Explain in very simple language suitable for beginners. Use analogies and simple examples.',

    exam:
      'Create exam-ready notes with key points, important facts, and likely exam questions.',

    revision:
      'Create a concise short revision summary with only the most important points.',

    detailed:
      'Create comprehensive detailed notes covering all important concepts.'
  };

  const prompt = `
${modes[mode]}

Content:
${text.substring(0, 8000)}

Generate well-structured study notes.
`;

  return callAI(
    prompt,
    'You are an expert AI study assistant. Generate clear, structured, educational content.'
  );
};

const generateFlashcards = async (
  text,
  count = 10
) => {

  const prompt = `
Generate ${count} flashcards from this content.

Return ONLY valid JSON array:

[
  {
    "front": "question",
    "back": "answer",
    "difficulty": "easy|medium|hard"
  }
]

Content:
${text.substring(0, 6000)}
`;

  const result = await callAI(
    prompt,
    'You are an expert educator. Return only valid JSON, no markdown.'
  );

  try {

    const cleaned = result
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    return JSON.parse(cleaned);

  } catch {

    return [];
  }
};

const generateQuiz = async (
  text,
  type = 'mixed',
  difficulty = 'medium',
  count = 10
) => {

  const prompt = `
Generate ${count} quiz questions from this content.

Types: mcq, truefalse, fillblank, oneword
Difficulty: ${difficulty}

Return ONLY valid JSON array:

[
  {
    "type":"mcq",
    "question":"...",
    "options":["A","B","C","D"],
    "answer":"A",
    "explanation":"...",
    "difficulty":"${difficulty}"
  }
]

Content:
${text.substring(0, 6000)}
`;

  const result = await callAI(
    prompt,
    'You are an expert exam creator. Return only valid JSON, no markdown.'
  );

  try {

    const cleaned = result
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    return JSON.parse(cleaned);

  } catch {

    return [];
  }
};

const chatWithPDF = async (
  text,
  question,
  chatHistory = []
) => {

  const history = chatHistory
    .slice(-6)
    .map(m => ({
      role: m.role,
      content: m.content
    }));

  const messages = [
    {
      role: 'system',
      content:
        'You are a helpful AI tutor. Answer questions based on the provided document content. Be clear, educational, and thorough.'
    },

    {
      role: 'user',
      content: `
Document content:
${text.substring(0, 6000)}

Answer questions based on this document.
`
    },

    {
      role: 'assistant',
      content:
        `I've read the document. Ask me anything about it!`
    },

    ...history,

    {
      role: 'user',
      content: question
    }
  ];

  const response = await axios.post(
    `${process.env.GROK_API_URL}/chat/completions`,
    {
      model: AI_MODEL,
      messages,
      max_tokens: 2000
    },

    {
      headers: {
        Authorization: `Bearer ${process.env.GROK_API_KEY}`,
        'Content-Type': 'application/json'
      },

      timeout: 60000
    }
  );

  return response.data.choices[0].message.content;
};

const detectTopics = async (text) => {

  const prompt = `
List the main topics/subjects from this content as a JSON array of strings.

Max 8 topics.

Return ONLY JSON array:
["topic1","topic2"]

Content:
${text.substring(0, 3000)}
`;

  const result = await callAI(prompt);

  try {

    const cleaned = result
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    return JSON.parse(cleaned);

  } catch {

    return ['General'];
  }
};

module.exports = {
  callAI,
  generateSummary,
  generateFlashcards,
  generateQuiz,
  chatWithPDF,
  detectTopics
};