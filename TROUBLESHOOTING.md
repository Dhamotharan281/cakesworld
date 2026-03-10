# 🔧 Fix 500 Internal Server Errors

## Quick Diagnosis

Run this command to check what's wrong:

```bash
cd backend
node diagnostic.js
```

## Common Issues & Fixes

### 1. MongoDB Not Running ❌

**Symptoms:** All API endpoints return 500 errors

**Fix:**
```bash
# Windows - Start MongoDB
mongod

# Or if installed as service
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 2. Database Not Seeded ⚠️

**Symptoms:** Empty responses or "not found" errors

**Fix:**
```bash
cd backend
npm run seed
```

This creates:
- Super Admin: admin@macake.com / admin123
- Branch Admins, Customers, Employees
- Sample products and categories

### 3. Ollama Not Running ❌

**Symptoms:** Server starts but AI features fail

**Fix:**
```bash
# Start Ollama
ollama serve

# In another terminal, pull models
ollama pull phi3:mini
ollama pull nomic-embed-text
```

### 4. Port Already in Use

**Symptoms:** "EADDRINUSE" error

**Fix:**
```bash
# Windows - Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

## Step-by-Step Recovery

### Step 1: Check MongoDB
```bash
# Test connection
mongosh mongodb://localhost:27017/ma-cake-platform

# If fails, start MongoDB first
```

### Step 2: Seed Database
```bash
cd backend
npm run seed
```

### Step 3: Start Ollama (Optional for basic features)
```bash
ollama serve
ollama pull phi3:mini
```

### Step 4: Start Backend
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB connected
✅ Ollama connected. Available models: phi3:mini, nomic-embed-text
🎂 MA Cake Platform API running on port 5000
```

### Step 5: Start Frontend
```bash
cd frontend
npm run dev
```

## Verify It's Working

Open browser console and check:
- ✅ No 500 errors
- ✅ Branches load
- ✅ Categories load
- ✅ Products load

## Still Having Issues?

Check backend terminal for error messages:
```bash
cd backend
npm run dev
```

Look for:
- MongoDB connection errors
- Model/Schema errors
- Port conflicts
- Missing dependencies

## Quick Test

```bash
# Test API directly
curl http://localhost:5000/api/health

# Should return:
# {"status":"OK","timestamp":"...","service":"MA Cake Platform API"}
```

## Need Help?

1. Check backend console logs
2. Check MongoDB is running: `mongosh`
3. Check Ollama is running: `ollama list`
4. Verify .env file exists with correct settings
