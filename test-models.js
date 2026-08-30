const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');

async function run() {
  let apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && fs.existsSync('.env.local')) {
    const match = fs.readFileSync('.env.local', 'utf-8').match(/GEMINI_API_KEY=["']?(.*?)["']?(?:\r|\n|$)/);
    if (match) apiKey = match[1];
  }
  
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: 'Respond with just the word "Hello".'
    });
    console.log('Success gemini-3.6-flash:', response.text);
  } catch (e) {
    console.error('Error gemini-3.6-flash:', e.message || e);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: 'Respond with just the word "Hello".'
    });
    console.log('Success gemini-1.5-flash:', response.text);
  } catch (e) {
    console.error('Error gemini-1.5-flash:', e.message || e);
  }
}
run();
