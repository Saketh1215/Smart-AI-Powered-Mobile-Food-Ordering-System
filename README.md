# Intelligent Bistro 🍽️

A premium AI-powered restaurant ordering mobile app built with Expo (React Native).

## Features

- **AI Chatbot Ordering** - Natural language ordering via Claude AI
- **Menu Browsing** - Search, filter by category, featured items
- **Smart Cart** - Real-time price calculations, promo codes
- **Order Management** - Place orders, track status, reorder
- **User Profile** - Edit profile, saved addresses, payment methods
- **Dark/Light Theme** - Full theme support
- **Offline Support** - Graceful degradation without backend

## Tech Stack

- **Frontend**: Expo SDK 54, React Native 0.81.5, React 19
- **Navigation**: expo-router (tabs + stack)
- **State Management**: Zustand
- **Styling**: StyleSheet (no external libraries)
- **AI Integration**: Claude API via Opuscode proxy
- **Storage**: AsyncStorage for persistence
- **Images**: expo-image for lazy loading

## Project Structure

```
intelligent-bistro/
├── app/                    # Expo Router screens
│   ├── (app)/             # Main app tabs
│   │   ├── menu.tsx       # Menu screen
│   │   ├── chat.tsx       # AI Chat screen
│   │   ├── cart.tsx       # Cart screen
│   │   ├── orders.tsx     # Order history
│   │   └── profile.tsx    # User profile
│   └── (auth)/            # Auth screens
│       ├── login.tsx
│       └── register.tsx
├── components/             # Reusable components
│   ├── cart/
│   ├── menu/
│   ├── orders/
│   └── profile/
├── contexts/              # React contexts
│   └── ThemeContext.tsx
├── data/                  # Static data
│   └── menuData.ts       # 28 menu items
├── hooks/                 # Custom hooks
├── services/              # API services
└── store/                # Zustand stores
    ├── authStore.ts
    ├── cartStore.ts
    ├── chatStore.ts
    └── ordersStore.ts
```

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn
- Expo CLI (`npx expo`)
- Expo Go app on your phone (for testing)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd intelligent-bistro-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   *(Note: If .env.example doesn't exist, create .env manually)*

4. Add your Anthropic API key to `.env`:
   ```env
   ANTHROPIC_API_KEY=your_api_key_here
   PORT=3000
   NODE_ENV=development
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```
   Backend runs on `http://localhost:3000`

### Mobile App Setup

1. Navigate to the app directory:
   ```bash
   cd intelligent-bistro
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your backend URL in `.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_IP:3000
   ```
   **Important**: Replace `YOUR_IP` with your computer's local IP address (not `localhost`).
   Find your IP with:
   - Windows: `ipconfig` → IPv4 Address
   - Mac/Linux: `ifconfig` → inet

4. Start Expo development server:
   ```bash
   npx expo start
   ```

5. On your phone:
   - Open Expo Go app
   - Scan the QR code
   - Or press `a` for Android emulator

### Testing the AI Chatbot

The chatbot understands natural language:

| Command | Example |
|---------|---------|
| Add item | "Add a burger" or "I want fries" |
| Remove item | "Remove the pizza" |
| Show category | "Show me drinks" or "Show desserts" |
| Recommendations | "What's popular?" or "Suggest something spicy" |
| View cart | "Show my cart" |
| Clear cart | "Clear my order" |

## Environment Variables

### Backend (.env)
```env
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx  # Your Anthropic/Opuscode key
PORT=3000                               # Server port
NODE_ENV=development                    # or production
```

### Mobile App (.env)
```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:3000  # Your backend URL
```

## Available Scripts

### Backend
```bash
cd intelligent-bistro-backend
npm run dev          # Start with nodemon (auto-reload)
npm start            # Start normally
```

### Mobile App
```bash
cd intelligent-bistro
npx expo start       # Start Metro bundler
npx expo start --clear  # Clear cache and restart
```

## Demo Mode

The app comes with demo data:

- **Demo User**: `harsh@bistro.com` (password: any 6+ chars)
- **Pre-populated Orders**: 2 delivered orders for testing
- **Promo Codes**: `BISTRO10` (10% off), `WELCOME20` (20% off)

## Troubleshooting

### "Cannot connect to backend"
1. Check backend is running (`curl http://localhost:3000/health`)
2. Verify `EXPO_PUBLIC_API_URL` in mobile `.env`
3. Ensure phone is on same WiFi as computer
4. Check firewall allows port 3000

### "AI features not working"
1. Verify `ANTHROPIC_API_KEY` in backend `.env`
2. Check backend logs for API errors
3. Ensure model name is correct for your API provider

### Metro bundler issues
```bash
# Clear cache and restart
npx expo start --clear

# Or delete node_modules and reinstall
rm -rf node_modules
npm install
```

## Security Notes

- **Never commit `.env` files** - API keys are sensitive
- The `.gitignore` should exclude all `.env` files
- Use environment variables for all secrets
- In production, use HTTPS and secure token storage

## License

Private project - All rights reserved