import { Ollama } from 'ollama';

let ollamaClient = null;

export const initOllama = async () => {
  try {
    ollamaClient = new Ollama({
      host: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    });

    // Check if Ollama is running
    const models = await ollamaClient.list();
    console.log(`✅ Ollama connected. Available models: ${models.models.map(m => m.name).join(', ')}`);

    // Pull required models if not present
    const requiredModels = [
      process.env.OLLAMA_MODEL || 'phi3:mini',
      process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
    ];

    for (const model of requiredModels) {
      const exists = models.models.some(m => m.name.includes(model.split(':')[0]));
      if (!exists) {
        console.log(`📥 Pulling model: ${model}...`);
        await ollamaClient.pull({ model, stream: false });
        console.log(`✅ Model ${model} ready`);
      }
    }
  } catch (error) {
    console.warn(`⚠️  Ollama not available: ${error.message}. AI features will be limited.`);
  }
};

export const getOllamaClient = () => ollamaClient;

// Generate text completion
export const generateCompletion = async (prompt, systemPrompt = '', options = {}) => {
  if (!ollamaClient) throw new Error('Ollama client not initialized');

  const response = await ollamaClient.chat({
    model: process.env.OLLAMA_MODEL || 'phi3:mini',
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      { role: 'user', content: prompt },
    ],
    options: {
      temperature: 0.7,
      num_predict: 1024,
      ...options,
    },
  });

  return response.message.content;
};

// Generate embeddings for RAG
export const generateEmbedding = async (text) => {
  if (!ollamaClient) throw new Error('Ollama client not initialized');

  const response = await ollamaClient.embeddings({
    model: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
    prompt: text,
  });

  return response.embedding;
};

// Stream completion
export const streamCompletion = async (prompt, systemPrompt = '', onChunk) => {
  if (!ollamaClient) throw new Error('Ollama client not initialized');

  const stream = await ollamaClient.chat({
    model: process.env.OLLAMA_MODEL || 'phi3:mini',
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      { role: 'user', content: prompt },
    ],
    stream: true,
  });

  let fullText = '';
  for await (const chunk of stream) {
    const text = chunk.message.content;
    fullText += text;
    if (onChunk) onChunk(text);
  }
  return fullText;
};

export default { getOllamaClient, generateCompletion, generateEmbedding, streamCompletion };
