#!/bin/bash

echo "🔧 MA Cake Platform Debug & Fix Script"
echo "======================================"

# 1. Check if backend is running
echo "1. Checking backend server..."
curl -s http://localhost:5001/api/health > /dev/null
if [ $? -eq 0 ]; then
    echo "✅ Backend is running on port 5001"
else
    echo "❌ Backend not running. Start with: cd backend && npm run dev"
fi

# 2. Test login endpoint
echo "2. Testing login endpoint..."
curl -s -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@macake.com","password":"admin123"}' > /dev/null
if [ $? -eq 0 ]; then
    echo "✅ Login endpoint responding"
else
    echo "❌ Login endpoint not working"
fi

# 3. Check MongoDB connection
echo "3. Checking database..."
echo "Run: cd backend && npm run seed"

# 4. Test product creation
echo "4. Testing product API..."
echo "Login as branch admin and try creating product"

# 5. Test inventory creation  
echo "5. Testing inventory API..."
echo "Login as branch admin and try creating inventory"

echo ""
echo "🚀 Quick fixes:"
echo "1. cd backend && npm run seed"
echo "2. cd backend && npm run dev"
echo "3. Login with: admin@macake.com / admin123"
echo "4. Create branch first, then login as branch admin"