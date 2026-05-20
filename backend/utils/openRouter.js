const axios = require('axios');

const generateQuestions = async (examTitle, domain, description, difficulty, numQuestions) => {
  const prompt = `You are an expert quiz generator. Generate exactly ${numQuestions} multiple-choice questions for an exam titled "${examTitle}" in the domain of "${domain}". 
Description: ${description}
Difficulty level: ${difficulty}.
Return the output strictly as a JSON array of objects with the following schema:
[
  {
    "questionText": "The question string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "The exact string of the correct option",
    "explanation": "A short explanation of the answer"
  }
]
Do not include any markdown, backticks, or text outside the JSON array. Output ONLY valid JSON.`;

  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'openrouter/free', // Using a free or fast model, adjust as needed
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    let parsed;
    try {
      // Find the first JSON array or object in the text
      const arrayMatch = content.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (arrayMatch) {
        parsed = JSON.parse(arrayMatch[0]);
      } else {
        const objectMatch = content.match(/\{[\s\S]*\}/);
        if (objectMatch) {
          parsed = JSON.parse(objectMatch[0]);
        } else {
          parsed = JSON.parse(content);
        }
      }
    } catch (e) {
      console.error('Failed to parse content as JSON:', content);
      throw new Error('Failed to parse AI response as JSON');
    }

    if (Array.isArray(parsed)) {
      return parsed;
    } else if (parsed && Array.isArray(parsed.questions)) {
      return parsed.questions;
    } else if (parsed && typeof parsed === 'object') {
      const values = Object.values(parsed);
      const arrayVal = values.find(v => Array.isArray(v));
      if (arrayVal) return arrayVal;
      
      if (parsed.questionText) {
        return [parsed];
      }
    }

    throw new Error('AI response did not contain a valid questions array');
  } catch (error) {
    console.error('Error generating questions from OpenRouter:', error);
    throw new Error(error.message || 'Failed to generate questions');
  }
};

const generateFeedback = async (score, percentage, answers) => {
  // We can pass a summary of answers to generate feedback
  const prompt = `Analyze this student's exam performance. Score: ${score}, Percentage: ${percentage}%.
Here are the answers they got wrong/right (Summary):
${JSON.stringify(answers)}
Provide personalized feedback strictly as a JSON object:
{
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "suggestions": "A motivational paragraph with actionable advice."
}
Output ONLY valid JSON without markdown.`;

  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'openrouter/free',
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    let parsed;
    try {
      const objectMatch = content.match(/\{[\s\S]*\}/);
      if (objectMatch) {
        parsed = JSON.parse(objectMatch[0]);
      } else {
        parsed = JSON.parse(content);
      }
    } catch (e) {
      console.error('Failed to parse feedback content as JSON:', content);
      throw new Error('Failed to parse feedback AI response as JSON');
    }

    return parsed;
  } catch (error) {
    console.error('Error generating feedback from OpenRouter:', error);
    return { strengths: [], weaknesses: [], suggestions: "Keep practicing!" };
  }
}

module.exports = { generateQuestions, generateFeedback };
