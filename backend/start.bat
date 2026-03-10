@echo off
echo ========================================
echo MA Cake Platform - Quick Fix Tool
echo ========================================
echo.

echo [1/4] Checking MongoDB...
mongosh --eval "db.version()" --quiet >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] MongoDB is running
) else (
    echo [ERROR] MongoDB is NOT running
    echo.
    echo Fix: Start MongoDB with one of these commands:
    echo   - mongod
    echo   - net start MongoDB
    echo.
    pause
    exit /b 1
)

echo.
echo [2/4] Checking Ollama...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Ollama is running
) else (
    echo [WARNING] Ollama is NOT running
    echo AI features will be disabled
    echo.
    echo Fix: Start Ollama with:
    echo   - ollama serve
)

echo.
echo [3/4] Checking if database is seeded...
cd backend
node -e "import('mongoose').then(m => m.default.connect('mongodb://localhost:27017/ma-cake-platform').then(() => m.default.connection.db.listCollections().toArray()).then(c => { console.log(c.length > 0 ? '[OK] Database has data' : '[WARNING] Database is empty - Run: npm run seed'); process.exit(0); }));" 2>nul

echo.
echo [4/4] Starting backend server...
echo.
npm run dev

pause
