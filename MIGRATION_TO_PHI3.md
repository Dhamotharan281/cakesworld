# Migration Guide: Llama 3.2 → Phi3 Mini

## ✅ Changes Applied

All references to `llama3.2:3b` have been replaced with `phi3:mini` across:
- ✅ Backend environment configuration (`.env.example`)
- ✅ Ollama client configuration (`ollama.js`)
- ✅ README documentation
- ✅ Docker deployment instructions

## 🚀 Quick Setup

### 1. Pull Phi3 Mini Model

```bash
# Pull the new model
ollama pull phi3:mini

# Verify it's available
ollama list
```

### 2. Update Your .env File

If you have an existing `.env` file, update it:

```bash
OLLAMA_MODEL=phi3:mini
```

### 3. Restart Your Application

```bash
# Stop current backend
# Then restart
cd backend && npm run dev
```

### 4. For Docker Users

```bash
# Pull model inside container
docker exec ma-cake-ollama ollama pull phi3:mini

# Restart backend container
docker-compose restart backend
```

## 📊 Phi3 Mini vs Llama 3.2

| Feature | Phi3 Mini | Llama 3.2:3b |
|---------|-----------|--------------|
| Size | ~2.3GB | ~2GB |
| Speed | Fast | Fast |
| Quality | High | High |
| Context | 4K tokens | 8K tokens |
| Best For | Concise responses | Detailed responses |

## 🎯 Why Phi3 Mini?

- **Efficient**: Smaller memory footprint
- **Fast**: Quick response times for chat
- **Accurate**: Excellent for product recommendations
- **Microsoft-backed**: Well-maintained model

## ⚠️ Notes

- Phi3 Mini has a smaller context window (4K vs 8K tokens)
- For very long conversations, consider using `phi3:medium` instead
- Embedding model (`nomic-embed-text`) remains unchanged
- All AI features work identically with Phi3 Mini

## 🔄 Rollback (if needed)

To switch back to Llama 3.2:

```bash
# In .env
OLLAMA_MODEL=llama3.2:3b

# Pull model
ollama pull llama3.2:3b
```

---

**Migration Complete!** 🎉 Your MA Cake Platform now uses Phi3 Mini for all AI features.
