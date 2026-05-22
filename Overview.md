# Intelligent Bistro - Complete Project Overview

## Table of Contents
1. [Project Structure](#project-structure)
2. [Technology Stack](#technology-stack)
3. [Mobile App (intelligent-bistro)](#mobile-app)
4. [Backend API (intelligent-bistro-backend)](#backend-api)
5. [AI Integration](#ai-integration)
6. [State Management](#state-management)
7. [Component Architecture](#component-architecture)
8. [How Everything Works Together](#how-everything-works-together)

---

## Project Structure

```
Expo go mobile app food ordering/
├── intelligent-bistro/           # React Native Mobile App (Expo)
├── intelligent-bistro-backend/   # Node.js Express Backend API
├── intelligent-bistro-admin/      # React Admin Dashboard (Web)
└── README.md
```

---

## Technology Stack

### Mobile App (intelligent-bistro)
| Technology | Version | Purpose |
|------------|---------|---------|
| Expo SDK | 54 | Development framework |
| React Native | 0.81.5 | Core mobile framework |
| React | 19.1.0 | UI library |
| expo-router | 6.0.23 | File-based navigation |
| Zustand | 5.0.13 | State management |
| expo-image | 3.0.11 | Optimized image loading |
| AsyncStorage | 2.2.0 | Local data persistence |
| expo-linear-gradient | 15.0.8 | Gradient backgrounds |
| @expo/vector-icons | 15.1.1 | Icon library (Ionicons) |

### Backend API (intelligent-bistro-backend)
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | - | Runtime environment |
| Express | 4.21.0 | Web framework |
| @anthropic-ai/sdk | 0.24.0 | Claude AI SDK |
| cors | 2.8.5 | Cross-origin resource sharing |
| dotenv | 16.4.5 | Environment variables |

### Admin Portal (intelligent-bistro-admin)
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3.1 | UI framework |
| Vite | 6.0.3 | Build tool |
| TypeScript | 5.6.3 | Type safety |
| Tailwind CSS | 3.4.17 | Styling |
| Zustand | 5.0.0 | State management |
| Recharts | 2.14.1 | Data visualization |
| React Router | 6.28.0 | Navigation |

---

## Mobile App (intelligent-bistro)

### Directory Structure

```
intelligent-bistro/
├── app/                          # Expo Router pages
│   ├── (app)/                    # Authenticated app screens
│   │   ├── _layout.tsx          # Tab navigator layout
│   │   ├── menu.tsx             # Menu browsing screen
│   │   ├── chat.tsx             # AI chatbot screen
│   │   ├── cart.tsx             # Shopping cart screen
│   │   ├── orders.tsx           # Order history screen
│   │   └── profile.tsx           # User profile screen
│   ├── (auth)/                   # Authentication screens
│   │   ├── _layout.tsx          # Auth layout
│   │   ├── login.tsx            # Login screen
│   │   └── register.tsx          # Registration screen
│   ├── (admin)/                  # Admin screens (future)
│   │   ├── _layout.tsx
│   │   ├── dashboard.tsx
│   │   ├── menu.tsx
│   │   ├── orders.tsx
│   │   ├── users.tsx
│   │   └── profile.tsx
│   └── _layout.tsx              # Root layout (providers)
├── components/                   # Reusable UI components
│   ├── ui/                      # Base UI elements
│   │   ├── Badge.tsx            # Status/labels badge
│   │   ├── Button.tsx            # Button component
│   │   ├── Input.tsx             # Text input component
│   │   └── Logo.tsx              # App logo component
│   ├── menu/                    # Menu-related components
│   │   ├── MenuCard.tsx          # Menu item card with quantity controls
│   │   ├── MenuItemCard.tsx      # Alternative menu item display
│   │   ├── CategoryPill.tsx      # Category filter pill
│   │   ├── FeaturedBanner.tsx    # Featured item banner
│   │   └── MenuHeader.tsx        # Menu header with search
│   ├── cart/                     # Cart-related components
│   │   ├── CartItemCard.tsx      # Cart item row
│   │   ├── CartSummary.tsx       # Order total summary
│   │   ├── EmptyCart.tsx         # Empty cart state
│   │   └── PromoCode.tsx         # Promo code input
│   ├── orders/                   # Order-related components
│   │   ├── OrderCard.tsx         # Order card display
│   │   └── OrderStatusBadge.tsx  # Order status indicator
│   ├── profile/                  # Profile-related components
│   │   ├── ProfileHeader.tsx     # Profile header
│   │   ├── SettingsItem.tsx      # Settings list item
│   │   └── StatCard.tsx          # Profile statistics
│   ├── chat/                     # Chat components
│   │   └── TypingIndicator.tsx   # AI typing animation
│   ├── ErrorBoundary.tsx         # Global error handler
│   └── Skeleton.tsx              # Loading skeleton UI
├── store/                        # Zustand state stores
│   ├── authStore.ts             # Authentication state
│   ├── cartStore.ts             # Shopping cart state
│   ├── chatStore.ts             # Chat/messages state
│   ├── ordersStore.ts           # Orders state
│   └── adminStore.ts            # Admin state (future)
├── contexts/                     # React contexts
│   └── ThemeContext.tsx          # Dark/light theme provider
├── hooks/                        # Custom hooks
│   └── useAuth.ts               # Authentication hook
├── services/                     # API services
│   └── api.ts                   # Backend API client
├── data/                         # Static data
│   └── menuData.ts              # Menu items data
├── assets/                       # Static assets
│   └── images/                   # Images (banners, logos)
├── app.json                      # Expo configuration
└── package.json                  # Dependencies
```

### App Routes (File-Based Routing with expo-router)

| Screen | Route | Description |
|--------|-------|-------------|
| Login | `/login` | User authentication |
| Register | `/register` | New user registration |
| Menu | `/menu` | Browse menu items |
| AI Chat | `/chat` | Claude AI chatbot |
| Cart | `/cart` | Shopping cart |
| Orders | `/orders` | Order history |
| Profile | `/profile` | User profile/settings |

### Why expo-router?
- **File-based routing**: Pages are folders/files, not code
- **Tab navigation**: Easy bottom tab setup
- **Deep linking**: Native mobile links work automatically
- **TypeScript support**: Full type safety

---

## Backend API (intelligent-bistro-backend)

### Directory Structure

```
intelligent-bistro-backend/
├── src/
│   ├── index.js                 # Express server entry
│   ├── routes/                  # API routes
│   │   └── chat.js             # Chat API routes
│   ├── services/                # Business logic
│   │   └── claudeService.js    # Claude AI integration
│   ├── middleware/              # Express middleware
│   │   └── auth.js             # Authentication middleware
│   └── data/                    # Static data
│       └── menuData.js         # Menu for AI context
├── .env                        # Environment variables
├── package.json
└── .gitignore
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/chat` | AI chat message |

### Why Express.js?
- **Lightweight**: Minimal overhead, fast responses
- **Middleware**: Easy request/response processing
- **RESTful**: Simple API design
- **JSON**: Native JSON support

---

## AI Integration

### How AI Works in This Project

```
┌─────────────────┐     User Message      ┌──────────────────┐
│   Mobile App    │ ─────────────────────► │  Backend API     │
│                 │                       │                  │
│  chatStore.ts   │                       │  Express Server  │
│  sendMessage()  │                       │       ↓          │
└─────────────────┘                       │  Claude SDK      │
                                          └────────┬─────────┘
                                                   │
                                    AI Processing  │
                                                   ▼
                                          ┌──────────────────┐
                                          │  Claude AI       │
                                          │  (Sonnet 4.6)    │
                                          │                  │
                                          │  • Understands   │
                                          │  • Responds      │
                                          │  • Extracts      │
                                          │    intent        │
                                          └────────┬─────────┘
                                                   │
                                    AI Response    │
                                                   ▼
                                          ┌──────────────────┐
                                          │  Mobile App      │
                                          │                  │
                                          │  Display reply   │
                                          │  Add to cart     │
                                          └──────────────────┘
```

### AI Flow

1. **User sends message** → "I want a cheeseburger"

2. **Mobile App** (`chatStore.ts`):
   ```typescript
   sendMessage: async (text: string) => {
     // Add user message to chat
     // Check for "add" patterns
     const { added, item } = findAndAddItem(text);
     // Get AI response
     let aiReply = await getAIResponse(text, history);
   }
   ```

3. **Backend receives** → POST `/api/chat`
   ```javascript
   app.post('/api/chat', async (req, res) => {
     const { message, sessionId } = req.body;
     // Call Claude AI
     const response = await claude.messages.create({
       model: 'claude-sonnet-4-6',
       messages: [{ role: 'user', content: message }]
     });
     res.json({ response });
   });
   ```

4. **Claude AI Processing**:
   - Receives user message
   - Uses menu context (30+ items)
   - Understands intent (ordering, questions, recommendations)
   - Generates helpful response
   - Returns structured message

5. **Mobile App displays**:
   - Shows AI response in chat bubble
   - If item was added → shows cart summary
   - Updates chat history

### AI Capabilities

| Capability | Description |
|------------|-------------|
| **Natural Language Ordering** | "Add a spicy burger" → Adds to cart |
| **Menu Recommendations** | "What do you recommend for lunch?" |
| **Category Browsing** | "Show me pizzas" |
| **Cart Management** | "Remove the burger" |
| **Personalized Suggestions** | Based on time of day, preferences |
| **Greeting & Small Talk** | Friendly, contextual responses |

### Why Claude AI?
- **Context awareness**: Remembers conversation
- **Natural language**: Understands user intent
- **Fast responses**: Optimized for mobile
- **Reliable**: Enterprise-grade AI

---

## State Management (Zustand)

### Store Architecture

```
┌─────────────────────────────────────────────────────┐
│                   App State                         │
├─────────────┬──────────────┬──────────────────────┤
│ authStore   │ cartStore    │ chatStore            │
│             │              │                      │
│ • user      │ • items      │ • messages           │
│ • isAuth    │ • addItem    │ • sendMessage        │
│ • login     │ • removeItem │ • isTyping            │
│ • logout    │ • getTotal   │ • clearChat           │
└─────────────┴──────────────┴──────────────────────┘
```

### authStore.ts
```typescript
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email, password) => Promise<void>;
  register: (name, email, password) => Promise<void>;
  logout: () => Promise<void>;
}
```
**Purpose**: Manages user authentication, login/logout

### cartStore.ts
```typescript
interface CartState {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId, quantity) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}
```
**Purpose**: Manages shopping cart, adding/removing items, totals

### chatStore.ts
```typescript
interface ChatState {
  messages: Message[];
  isTyping: boolean;
  sendMessage: (text: string) => Promise<void>;
  clearChat: () => void;
}
```
**Purpose**: Manages AI chat, message history, AI responses

### ordersStore.ts
```typescript
interface OrderState {
  orders: Order[];
  placeOrder: (items, address, payment) => Promise<void>;
  getOrderHistory: () => Order[];
}
```
**Purpose**: Manages order history, placing orders

### Why Zustand?
- **Lightweight**: Minimal boilerplate
- **No providers**: Direct store access
- **Devtools**: Built-in Redux devtools support
- **TypeScript**: Full type safety
- **Persist**: Easy localStorage sync

---

## Component Architecture

### UI Layer Pattern

```
┌─────────────────────────────────────────┐
│            Screen (page)                │
│         e.g., menu.tsx                  │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│          Feature Components             │
│    e.g., MenuCard, CategoryPill         │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│           Base UI Components            │
│       e.g., Badge, Button, Input       │
└─────────────────────────────────────────┘
```

### Component Breakdown

#### Base UI Components (`components/ui/`)
- **Badge**: Status labels, tags, categories
- **Button**: Reusable button with variants
- **Input**: Text input field
- **Logo**: App logo display

#### Feature Components

**Menu Components** (`components/menu/`):
- `MenuCard.tsx`: Item card with add/quantity controls
- `CategoryPill.tsx`: Filterable category pill
- `FeaturedBanner.tsx`: Featured item showcase
- `MenuHeader.tsx`: Search bar, title

**Cart Components** (`components/cart/`):
- `CartItemCard.tsx`: Item row with +/- controls
- `CartSummary.tsx`: Price breakdown, totals
- `EmptyCart.tsx`: Empty state illustration
- `PromoCode.tsx`: Discount code input

**Chat Components** (`components/chat/`):
- `TypingIndicator.tsx`: "AI is typing..." animation

**Order Components** (`components/orders/`):
- `OrderCard.tsx`: Order summary card
- `OrderStatusBadge.tsx`: Order status (preparing, delivered)

---

## How Everything Works Together

### User Flow Example: Ordering via AI

```
1. User opens app → Login screen
   ↓
2. User authenticates → authStore.login()
   ↓
3. Redirect to Menu → Menu items displayed
   ↓
4. User taps Chat tab → AI chatbot opens
   ↓
5. User types: "I want a cheeseburger please"
   ↓
6. chatStore.sendMessage() called
   ↓
7. findAndAddItem() extracts "cheeseburger"
   ↓
8. cartStore.addItem() → Adds to cart
   ↓
9. getAIResponse() → Calls Claude AI
   ↓
10. AI response: "Added Classic Cheeseburger! 🛒 Cart: 1 item ($4.99)"
   ↓
11. Chat displays message with cart summary
   ↓
12. User goes to Cart → Sees cheeseburger
   ↓
13. User places order → ordersStore.placeOrder()
```

### Theme System Flow

```
┌──────────────────────────────────────────┐
│           ThemeContext.tsx               │
│                                          │
│  • Provides theme state (dark/light)     │
│  • Offers toggleTheme() function         │
│  • Persists to AsyncStorage              │
└──────────────────┬───────────────────────┘
                   │
          ┌────────┴────────┐
          ▼                 ▼
   ┌────────────┐    ┌────────────┐
   │ Dark Theme │    │ Light Theme│
   │            │    │            │
   │ bg: #09090B│    │ bg: #FAFAFA│
   │ text: #FFF │    │ text: #18181│
   │ primary:   │    │ primary:   │
   │   #C8973A  │    │   #C8973A  │
   └────────────┘    └────────────┘
```

### Navigation Structure

```
┌─────────────────────────────────────────────────┐
│                  Root Layout                     │
│               (_layout.tsx)                      │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │           Auth Layout                       │  │
│  │           (auth/_layout.tsx)                │  │
│  │                                               │  │
│  │   [Login] ──────► [Register]                │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │           App Layout (Tabs)                 │  │
│  │           (app/_layout.tsx)                 │  │
│  │                                               │  │
│  │   ┌─────┬────────┬──────┬───────┬────────┐  │  │
│  │   │Menu │  Chat  │Cart  │Orders │Profile│  │  │
│  │   └─────┴────────┴──────┴───────┴────────┘  │  │
│  └────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

---

## API Integration

### Backend Connection (services/api.ts)

```typescript
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const chatAPI = {
  sendMessage: async (message: string, cart: CartItem[]) => {
    const response = await api.post('/api/chat', {
      message,
      cart,
      sessionId: Date.now().toString()
    });
    return response.data;
  }
};
```

### Currently Using Direct AI Calls

```typescript
// chatStore.ts - Direct Claude API call
const response = await fetch(OPUSCODE_API_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${OPUSCODE_API_KEY}`
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    messages: conversationHistory
  })
});
```

---

## Data Flow

### Menu Data
```
menuData.ts (static data)
       │
       │ import
       ▼
┌────────────────┐
│ cartStore.ts   │───► addItem()
│ chatStore.ts   │───► findAndAddItem()
│ menu.tsx       │───► displayMenu()
└────────────────┘
```

### Cart Flow
```
User Action: Tap "Add" button
       │
       ▼
┌────────────────┐
│  MenuCard.tsx  │
│  addItem(item) │
└───────┬────────┘
        │
        ▼
┌────────────────┐
│  cartStore.ts  │
│  items: []     │
└───────┬────────┘
        │
        ▼
┌────────────────┐
│  Cart Screen    │
│  getTotalPrice()│
└────────────────┘
```

---

## Configuration Files

### app.json (Expo Config)
```json
{
  "name": "intelligent-bistro",
  "slug": "intelligent-bistro",
  "version": "1.0.0",
  "sdkVersion": "54.0.0",
  "platforms": ["ios", "android"],
  "extra": {
    "apiUrl": "http://localhost:3000"
  }
}
```

### .env (Environment)
```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

---

## Running the Applications

### Mobile App
```bash
cd intelligent-bistro

# Development
npx expo start --clear

# Build for iOS
npx expo run:ios

# Build for Android
npx expo run:android
```

### Backend API
```bash
cd intelligent-bistro-backend

# Development (with hot reload)
npm run dev

# Production
npm start
```

---

## Future Enhancements

| Feature | Description | Status |
|---------|-------------|--------|
| Admin Portal | Web dashboard for restaurant | Completed |
| Real Backend | Connect mobile to actual API | Pending |
| Database | PostgreSQL for persistent data | Pending |
| Payments | UPI/Card integration | Pending |
| Push Notifications | Order updates, promotions | Pending |
| Order Tracking | Real-time delivery status | Pending |
| Reviews | User ratings and feedback | Pending |

---

## Summary

**Intelligent Bistro** is a full-stack food ordering system with:

1. **Mobile App** (React Native + Expo)
   - AI-powered chatbot for natural language ordering
   - Beautiful dark/light themed UI
   - Shopping cart with promo codes
   - Order history tracking

2. **Backend API** (Node.js + Express)
   - Claude AI integration for smart responses
   - RESTful endpoints
   - Menu context for personalized recommendations

3. **Admin Portal** (React + Vite)
   - Restaurant management dashboard
   - Menu CRUD operations
   - Analytics and insights

The system demonstrates modern mobile development patterns including file-based routing, centralized state management, component composition, and AI integration for enhanced user experience.