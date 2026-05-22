# Intelligent Bistro - 5-Minute Project Explanation

## 1 Minute: Technology Stack & Folder Structure

### Technology Stack

**Mobile App (intelligent-bistro)**
- **Framework**: Expo SDK 54 with React Native 0.81.5
- **Routing**: expo-router (file-based routing)
- **State Management**: Zustand 5.x for reactive state
- **Storage**: AsyncStorage for data persistence
- **UI Components**: Custom components with expo-image, expo-linear-gradient
- **AI Integration**: Claude AI via REST API (opuscode.pro)

**Admin Portal (intelligent-bistro-admin)**
- **Framework**: React 18 with Vite 6
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3.x with CSS variables for theming
- **Routing**: React Router v6
- **State Management**: Zustand with persist middleware
- **Icons**: Lucide React

**Backend (intelligent-bistro-backend)**
- Node.js Express server
- MongoDB for database

### Folder Structure

```
Expo go mobile app food ordering/
├── intelligent-bistro/          # Mobile App (React Native)
│   ├── app/                    # expo-router pages
│   │   ├── (app)/             # Main user screens (tabs)
│   │   ├── (admin)/           # Admin screens
│   │   └── (auth)/            # Auth screens
│   ├── components/            # Reusable UI components
│   ├── store/                  # Zustand stores
│   ├── contexts/              # React contexts
│   └── data/                   # Static data & types
│
├── intelligent-bistro-admin/  # Admin Portal (Web)
│   ├── src/
│   │   ├── pages/             # Page components
│   │   ├── components/        # UI components
│   │   ├── store/             # Zustand stores
│   │   └── data/              # Mock data
│   └── dist/                  # Production build
│
├── intelligent-bistro-backend/ # Node.js Backend
└── README.md
```

---

## 1 Minute: AI Integration & Smart Ordering

### How AI Integration Works

The chat system uses Claude AI to provide a conversational food ordering experience:

**1. Chat Store (`store/chatStore.ts`)**
```
User Message → findItemFromText() → Check patterns
                                    ↓
                           Find menu item match
                                    ↓
                    useCartStore.getState().addItem()
                                    ↓
                    Get AI response with combo suggestions
                                    ↓
                    Clean markdown → Display in chat
```

**2. AI API Integration**
```typescript
const OPUSCODE_API_URL = 'https://claude.opuscode.pro/api/v1/messages';

// Context sent to AI includes:
// - Full menu with prices
// - Category list
// - Ordering rules (say "add [item]")
// - Time-based suggestions
// - Markdown-free response requirement
```

**3. Smart Features**
- **Natural Language Understanding**: Patterns like "add pizza", "want a burger", "order fries"
- **Combo Suggestions**: After adding items, AI suggests complementary items
- **Personalized Recommendations**: Time-aware suggestions (breakfast/lunch/dinner)
- **Cart Auto-Update**: Items are instantly added to cart with real-time count/total

### How Users Order with AI

```
User: "I want a classic burger"
    ↓
AI understands intent → finds "Classic Burger" in menu
    ↓
Cart auto-updates → "✅ Added Classic Burger to your cart!"
    ↓
AI suggests → "🍟 Pro tip: Add French Fries to make it Classic combo!"
    ↓
User confirms order → Checkout with one tap
```

---

## 2 Minutes: Project Overview & UI Visualization

### Project Overview

**Intelligent Bistro** is a full-stack food ordering solution with:
1. **Customer Mobile App** - AI-powered conversational ordering
2. **Admin Portal** - Restaurant management dashboard
3. **Backend API** - Data synchronization and business logic

### UI Screens

#### Mobile App Screens

**1. Home/Menu Screen** (`app/(app)/index.tsx`)
```
┌─────────────────────────────────┐
│  🍽️ Intelligent Bistro         │
│  ──────────────────────────────│
│  [Search Bar] [Filter: All ▼]  │
│  ──────────────────────────────│
│  ┌─────────────────────────────┐│
│  │ 🎉 Today's Special          ││
│  │ 50% OFF on Pizzas!          ││
│  │ [Order Now]                 ││
│  └─────────────────────────────┘│
│  ──────────────────────────────│
│  [Burgers] [Pizza] [Drinks]... │
│  ──────────────────────────────│
│  ┌─────────┐  ┌─────────┐     │
│  │ 🍔      │  │ 🍕      │     │
│  │ Burger  │  │ Pizza   │     │
│  │ $8.99   │  │ $12.99  │     │
│  └─────────┘  └─────────┘     │
└─────────────────────────────────┘
```

**2. AI Chat Screen** (`app/(app)/chat.tsx`)
```
┌─────────────────────────────────┐
│  🤖 AI Food Buddy              │
│  ──────────────────────────────│
│  Bot: Hey! I'm your AI buddy!   │
│       Tell me what you're       │
│       craving or ask for       │
│       suggestions!             │
│  ──────────────────────────────│
│        User: I want pizza       │
│  ──────────────────────────────│
│  Bot: Great choice! 🍕        │
│       Added Margherita Pizza   │
│       to your cart!            │
│       🛒 Cart: 1 item ($12.99) │
│       💡 Add Garlic Bread      │
│          for perfect combo!    │
│  ──────────────────────────────│
│  [Type message...] [Send]      │
└─────────────────────────────────┘
```

**3. Cart Screen** (`app/(app)/cart.tsx`)
```
┌─────────────────────────────────┐
│  🛒 Your Cart           [3]    │
│  ──────────────────────────────│
│  ┌─────────────────────────────┐│
│  │ 🍔 Classic Burger    ×2   ││
│  │ Juicy beef patty            ││
│  │ $8.99 × 2         $17.98   ││
│  └─────────────────────────────┘│
│  ┌─────────────────────────────┐│
│  │ 🍟 French Fries      ×1   ││
│  │ Golden crispy              ││
│  │ $3.99             $3.99    ││
│  └─────────────────────────────┘│
│  ──────────────────────────────│
│  Subtotal:            $21.97   │
│  Delivery Fee:         $4.99   │
│  Tax (5%):            $1.10   │
│  ──────────────────────────────│
│  [Have promo code? Apply]     │
│  ──────────────────────────────│
│  Total:              $28.06   │
│  [    Checkout    ]           │
└─────────────────────────────────┘
```

**4. Order Tracking** (`app/(app)/orders.tsx`)
```
┌─────────────────────────────────┐
│  📦 My Orders                   │
│  ──────────────────────────────│
│  ┌─────────────────────────────┐│
│  │ #ORD1748         🔄 Preparing│
│  │ 22 May, 2:30 PM             │
│  │ ───────────────────────────│
│  │ 🍔 Classic Burger ×2      │
│  │ 🍟 French Fries ×1         │
│  │ 💳 UPI • $28.06            │
│  │ 📍 123 Main Street         │
│  │ 🕐 ETA: 2:45 - 2:55 PM     │
│  └─────────────────────────────┘│
│  ┌─────────────────────────────┐│
│  │ #ORD1745         ✅ Delivered│
│  │ 20 May, 1:00 PM             │
│  │ ───────────────────────────│
│  │ 🍕 Margherita Pizza ×1     │
│  │ ☕ Cold Coffee ×2          │
│  │ 💳 Card • $18.59           │
│  └─────────────────────────────┘│
└─────────────────────────────────┘
```

#### Admin Portal Screens

**1. Dashboard**
```
┌────────────────────────────────────────────────────────┐
│ 🍽️ Bistro Admin           [Bell] [🌙] [Admin ▼]       │
├────────────┬───────────────────────────────────────────┤
│ Dashboard  │  📊 Dashboard Overview                   │
│ Menu       │  ─────────────────────────────────────── │
│ Orders     │  ┌────────┐ ┌────────┐ ┌────────┐       │
│ Feedback   │  │ Today's│ │ Weekly │ │ Pending│       │
│ Promo      │  │ Orders│ │ Revenue│ │ Orders │       │
│ ───────────│  │  24    │ │ ₹45,230 │ │   5    │       │
│ Profile    │  └────────┘ └────────┘ └────────┘       │
│ ───────────│                                          │
│ Logout     │  Recent Orders                           │
│            │  ┌─────────────────────────────────────┐ │
│            │  │ #ORD1748 | ₹856 | Preparing | 5min  │ │
│            │  │ #ORD1747 | ₹432 | Out for Delivery  │ │
│            │  └─────────────────────────────────────┘ │
└────────────┴───────────────────────────────────────────┘
```

**2. Promo Code Management** (`src/pages/promo/PromoCodePage.tsx`)
```
┌────────────────────────────────────────────────────────┐
│ 🍽️ Bistro Admin           [Bell] [🌙] [Admin ▼]       │
├────────────┬───────────────────────────────────────────┤
│ Dashboard  │  🎁 Promo Codes          [+ Add Promo]   │
│ Menu       │  ─────────────────────────────────────── │
│ Orders     │  ┌─────────┐ ┌─────────┐ ┌─────────┐     │
│ Feedback   │  │ Active  │ │ Total   │ │ Inactive│     │
│ Promo ✓    │  │ Codes   │ │ Uses    │ │ Codes   │     │
│ ───────────│  │   4     │ │   127   │ │   1     │     │
│ Profile    │  └─────────┘ └─────────┘ └─────────┘     │
│ ───────────│  ─────────────────────────────────────── │
│ Logout     │  Code       │ Discount │ Min Order│Uses │
│            │  ────────────────────────────────────────│
│            │  BISTRO10   │ 10%      │ No min   │ 45  │
│            │  WELCOME20  │ 20%      │ ₹200     │ 23  │
│            │  PIZZA50    │ 50%      │ ₹400     │ 8   │
│            │  NEWYEAR    │ 15% OFF  │ ₹100     │ 51  │
└────────────┴───────────────────────────────────────────┘
```

---

## 1 Minute: Challenges & Conclusion

### Challenges Faced

1. **Cross-Platform State Sync**
   - Problem: Admin (web) and mobile use different storage (localStorage vs AsyncStorage)
   - Solution: Implemented dual-validation where mobile validates against stored codes first, then falls back to defaults

2. **AI Response Formatting**
   - Problem: Claude AI returned markdown (**bold**, *italic*) which broke UI
   - Solution: Added `cleanMarkdownText()` function to strip formatting before display

3. **Async Store Access in Chat**
   - Problem: Items not adding to cart when called from async function
   - Solution: Used `useCartStore.getState()` inside async handler for fresh state access

4. **Building Admin Portal from Scratch**
   - Problem: Found only 2 files existed when starting admin work
   - Solution: Rebuilt entire admin portal structure with auth, routing, and UI components

5. **TypeScript Strict Mode**
   - Problem: Multiple unused variable warnings blocking build
   - Solution: Cleaned up unused imports and parameters across all files

### Conclusion

**Intelligent Bistro** demonstrates modern mobile app development with:
- **AI-powered conversational UI** making food ordering natural and intuitive
- **Full-stack architecture** with separate customer and admin experiences
- **Real-time state management** with Zustand for reactive updates
- **Professional-grade theming** with dark mode support
- **Promo code system** that syncs between admin and mobile

The project showcases how AI can simplify complex user flows - instead of browsing menus and navigating multiple screens, users simply tell the AI what they want and it handles the rest. This "conversational commerce" approach reduces friction and creates a more engaging ordering experience.

**Tech Stack**: Expo + React Native (mobile), React + Vite + Tailwind (admin), Zustand (state), Claude AI (intelligence), TypeScript (type safety)