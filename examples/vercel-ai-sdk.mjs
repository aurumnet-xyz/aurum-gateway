// npm i ai @ai-sdk/openai-compatible
// export AURUM_API_KEY=au-...   (from: aurum keys add my-app)
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { generateText } from 'ai';

const aurum = createOpenAICompatible({
  name: 'aurum',
  baseURL: 'http://127.0.0.1:8377/v1',
  apiKey: process.env.AURUM_API_KEY,
});

const { text } = await generateText({
  model: aurum('deepseek/deepseek-v4.1-flash'),
  prompt: 'Explain what a local AI gateway does, in one sentence.',
});
console.log(text);
