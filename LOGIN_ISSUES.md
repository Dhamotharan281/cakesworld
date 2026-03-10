# 🔍 Login Issues - Root Cause Analysis

## Issues Found

### 1. ❌ Quick Login Button Has Wrong Email
**Location:** `frontend/src/pages/auth/LoginPage.jsx` (Line 22)

**Problem:**
```javascript
{ role: 'Branch Admin', email: 'branch@macake.com', password: 'branch123', ... }
```

**Actual seeded email:** `chennai@macake.com`

**Impact:** Quick login button for Branch Admin doesn't work

---

### 2. ⚠️ Database Connection String Mismatch
**Location:** `backend/.env` (Line 3)

**Current:**
```
MONGO_URI=mongodb://localhost:27017/mad
```

**Should be:**
```
MONGO_URI=mongodb://localhost:27017/ma-cake-platform
```

**Impact:** 
- Seed script creates data in `ma-cake-platform` database
- Backend connects to `mad` database (empty)
- Result: No users found, login fails

---

### 3. ⚠️ Password Hashing Salt Rounds Too High
**Location:** `backend/src/models/User.js` (Line 56)

**Current:**
```javascript
const salt = await bcrypt.genSalt(12);
```

**Issue:** 12 rounds is very slow (good for production, but overkill for development)

**Recommendation:** Use 10 rounds for development

---

## ✅ Solutions

### Solution 1: Fix Database Name (CRITICAL)

Update `.env` file:
```bash
MONGO_URI=mongodb://localhost:27017/ma-cake-platform
```

Then restart backend:
```bash
cd backend
npm run dev
```

### Solution 2: Re-seed Database

After fixing the database name:
```bash
cd backend
npm run seed
```

### Solution 3: Fix Quick Login Button

Update `frontend/src/pages/auth/LoginPage.jsx`:
```javascript
const quickLogins = [
  { role: 'Super Admin', email: 'admin@macake.com', password: 'admin123', ... },
  { role: 'Branch Admin', email: 'chennai@macake.com', password: 'branch123', ... },
  { role: 'Customer', email: 'customer@macake.com', password: 'test123', ... },
];
```

---

## 📋 Correct Login Credentials

After seeding, these accounts exist:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@macake.com | admin123 |
| Branch Admin (Chennai) | chennai@macake.com | branch123 |
| Branch Admin (Bangalore) | bangalore@macake.com | branch123 |
| Customer | customer@macake.com | test123 |
| Baker | ravi@macake.com | test123 |
| Counter Staff | meena@macake.com | test123 |
| Delivery | anbu@macake.com | test123 |

---

## 🔧 Quick Fix Steps

1. **Stop backend server** (Ctrl+C)

2. **Fix database name in .env:**
   ```
   MONGO_URI=mongodb://localhost:27017/ma-cake-platform
   ```

3. **Re-seed database:**
   ```bash
   cd backend
   npm run seed
   ```

4. **Start backend:**
   ```bash
   npm run dev
   ```

5. **Try logging in with:**
   - Email: `admin@macake.com`
   - Password: `admin123`

---

## 🧪 Test Login

### Manual Test:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@macake.com","password":"admin123"}'
```

### Expected Response:
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "redirect": "/super-admin/dashboard",
  "user": { ... }
}
```

---

## 🎯 Root Cause Summary

**Primary Issue:** Database name mismatch
- Seed script → `ma-cake-platform` database
- Backend → `mad` database
- Result: Backend can't find any users

**Secondary Issue:** Quick login button uses wrong email
- Button: `branch@macake.com`
- Actual: `chennai@macake.com`

---

## ✅ After Fix Checklist

- [ ] Database name is `ma-cake-platform` in .env
- [ ] Seed script completed successfully
- [ ] Backend shows "MongoDB connected"
- [ ] Can login with `admin@macake.com` / `admin123`
- [ ] Quick login buttons work correctly
