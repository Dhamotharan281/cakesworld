# 🎂 MA Cake E-Commerce Platform

**Full-Stack MERN + AI RAG + Ollama | Multi-Branch | RBAC**

A production-grade cake e-commerce platform with AI-powered features using Ollama (Llama 3.2), RAG (Retrieval Augmented Generation), real-time Socket.IO, and role-based access control.

---

## ✨ Features

### 🏪 Customer Website
- 🎂 Beautiful cake catalog with categories, filters, search
- 🛒 Full cart with toppings, cake messages, celebration customization
- 💳 Checkout with PayPal, COD, Wallet Points
- 📍 Multi-address management
- 📦 Real-time order tracking via Socket.IO
- 🤖 **AI Chat Assistant** powered by Ollama (phi3:mini)
- ⭐ Product reviews & ratings
- 🎁 Coupon codes & loyalty points

### 🏢 Super Admin Panel
- 🌿 Full branch management (Create, Edit, Activate/Deactivate)
- 👤 Auto-create branch admin accounts
- 📊 Cross-branch analytics with **AI insights**
- 🔍 All orders across branches

### 👨‍💼 Branch Admin Dashboard
- 📋 Real-time order management with status updates
- 🛍️ Product/cake catalog management
- 📦 Inventory management with **AI low-stock alerts**
- 👥 Employee management (Baker, Counter, Packaging, Delivery)
- 📈 Branch-level analytics

### 👨‍🍳 Employee Dashboard
- ✅ Assigned task view (preparation schedule)
- 🎂 Cake order queue with priority

### 🚚 Delivery Partner Dashboard
- 📍 Active delivery list
- 🔄 Status updates (Picked → On Way → Delivered)
- Real-time customer notifications

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Zustand, Framer Motion |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB + Mongoose |
| AI/LLM | **Ollama** (phi3:mini) |
| RAG | Vector embeddings with nomic-embed-text |
| Vector DB | ChromaDB |
| Auth | JWT + RBAC |
| Icons | Lucide React |
| Payments | PayPal SDK |
| Fonts | Playfair Display + Lato |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 7+
- [Ollama](https://ollama.ai) installed

### 1. Clone & Install

```bash
git clone <repo>
cd ma-cake-platform

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 2. Setup Ollama

```bash
# Install Ollama from https://ollama.ai

# Pull required models
ollama pull phi3:mini
ollama pull nomic-embed-text

# Start Ollama server (runs on http://localhost:11434)
ollama serve
```

### 3. Configure Environment

```bash
cd backend
cp .env.example .env
# Edit .env with your settings
```

### 4. Seed Database

```bash
cd backend
npm run seed
```

This creates:
| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@macake.com | admin123 |
| Branch Admin (Chennai) | chennai@macake.com | branch123 |
| Branch Admin (Bangalore) | bangalore@macake.com | branch123 |
| Customer | customer@macake.com | test123 |
| Baker | ravi@macake.com | test123 |
| Delivery | anbu@macake.com | test123 |

### 5. Run Development

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Open: **http://localhost:5173**

---

## 🤖 AI Features (Ollama RAG)

### AI Chat Assistant
- Customers ask questions about cakes
- RAG retrieves relevant products from vector store
- Ollama phi3:mini generates personalized responses

```
Customer: "I need a cake for my daughter's 5th birthday, she loves pink and unicorns"
AI: "Perfect! I'd recommend our Vanilla Rainbow Cake (₹649) or our custom Designer 
     Unicorn Cake (₹899). Both are veg-friendly and can be ready in 60-90 minutes..."
```

### Smart Inventory Alerts
- Detects low-stock items
- AI analyzes consumption patterns
- Generates restock recommendations with quantities

### AI Business Analytics
- 30-day order trend analysis
- Top product performance insights
- Revenue optimization suggestions
- Personalized business advice

### AI Cake Description Generator
- Branch admins can auto-generate product descriptions
- Input: name, flavour, price, ingredients
- Output: enticing marketing copy

---

## 📁 Project Structure

```
ma-cake-platform/
├── backend/
│   ├── server.js              # Express + Socket.IO server
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js          # MongoDB connection
│   │   │   └── ollama.js      # Ollama AI config
│   │   ├── models/
│   │   │   ├── User.js        # Users with RBAC
│   │   │   ├── Branch.js      # Branch management
│   │   │   ├── Product.js     # Cake catalog
│   │   │   ├── Order.js       # Orders with history
│   │   │   └── models.js      # Category, Inventory, Review, Coupon
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT + RBAC middleware
│   │   ├── routes/            # Express routes
│   │   ├── services/
│   │   │   └── aiService.js   # RAG + Ollama AI
│   │   └── utils/
│   │       └── seed.js        # Database seeder
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layouts/       # CustomerLayout, AdminLayout
│   │   │   ├── customer/      # ProductCard, AIChatWidget, BranchSelector
│   │   │   └── superadmin/    # BranchFormModal
│   │   ├── pages/
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── customer/      # Home, Products, Cart, Checkout, Orders
│   │   │   ├── superadmin/    # Dashboard, Branches, Analytics
│   │   │   ├── branchadmin/   # Dashboard, Products, Orders, Inventory
│   │   │   ├── employee/      # Dashboard
│   │   │   └── delivery/      # Dashboard
│   │   ├── store/
│   │   │   ├── authStore.js   # Zustand auth state
│   │   │   └── cartStore.js   # Zustand cart state
│   │   └── services/
│   │       └── api.js         # Axios API client
│   └── tailwind.config.js
│
└── docker-compose.yml
```

---

## 🔐 RBAC Roles

| Role | Dashboard | Access |
|------|-----------|--------|
| `super_admin` | /super-admin/dashboard | All branches, users, analytics |
| `branch_admin` | /branch-admin/dashboard | Own branch only |
| `baker` | /employee/dashboard | Assigned cake tasks |
| `counter_staff` | /employee/dashboard | Order counter |
| `packaging_staff` | /employee/dashboard | Packaging queue |
| `delivery` | /delivery/dashboard | Assigned deliveries |
| `customer` | / (website) | Shopping, orders |

---

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Pull Ollama models inside container
docker exec ma-cake-ollama ollama pull phi3:mini
docker exec ma-cake-ollama ollama pull nomic-embed-text
```

---

## 📡 API Endpoints

```
POST   /api/auth/register          Customer registration
POST   /api/auth/login             Login (all roles)
GET    /api/auth/me                Get current user

GET    /api/branches               List branches (public)
POST   /api/branches               Create branch (super_admin)
PUT    /api/branches/:id           Update branch
PATCH  /api/branches/:id/toggle    Toggle active status

GET    /api/products               List products
POST   /api/products               Create product (branch_admin)
GET    /api/products/:id           Single product

POST   /api/orders                 Place order (customer)
GET    /api/orders/my              My orders (customer)
GET    /api/orders/branch          Branch orders (branch_admin)
PATCH  /api/orders/:id/status      Update order status

GET    /api/inventory              Branch inventory
POST   /api/ai/chat                AI chat (Ollama RAG)
GET    /api/ai/inventory-alerts/:id  AI inventory alerts
GET    /api/ai/analytics/:id       AI business analytics
```

---

## 🎨 Design System

- **Primary**: Rose (#f43f5e) — brand color
- **Secondary**: Cream/Gold (#e8b43c) — accent
- **Typography**: Playfair Display (headings) + Lato (body)
- **Animations**: Float, shimmer, slide-up, fade-in
- **Cards**: Soft shadows, hover elevations
- **Pattern**: Dot backgrounds, gradient meshes

---

## 📧 Contact

Built with ❤️ for MA Cake Platform
