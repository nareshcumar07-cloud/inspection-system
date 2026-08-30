const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');

async function run() {
  let apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && fs.existsSync('.env.local')) {
    const match = fs.readFileSync('.env.local', 'utf-8').match(/GEMINI_API_KEY=["']?(.*?)["']?(?:\r|\n|$)/);
    if (match) apiKey = match[1];
  }
  console.log('Key length:', apiKey ? apiKey.length : 0);
  
  try {
    const ai = new GoogleGenAI({ apiKey });
    console.log('Success init');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Respond with just the word "Hello".'
    });
    console.log('Response:', response.text);
  } catch (e) {
    console.error('Error:', e.message || e);
  }
}
run();
