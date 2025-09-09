# Nysa - Personal Nutrition Companion

A personalized wellness app that adapts to your body's natural rhythms and provides tailored nutrition guidance.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm
- Firebase project

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd nysa
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```env
# OpenRouter API (get from https://openrouter.ai/keys)
VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
VITE_OPENROUTER_BASE_URL=https://openrouter.ai/api/v1/chat/completions

# Firebase Configuration (get from Firebase Console)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Start the development server:
```bash
npm run dev
```

## 🔒 Security & Environment Setup

### Important Security Notes:
- **Never commit `.env` files** - They contain sensitive API keys
- **Use environment variables** for all sensitive configuration
- **Firebase config is public** but should still be in env vars for flexibility

### Firebase Setup:
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication and Firestore
3. Add your domain to authorized domains in Authentication settings
4. Copy your Firebase config to `.env`

### API Keys:
- **OpenRouter**: Get your API key from https://openrouter.ai/keys
- **Firebase**: Available in your Firebase project settings

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🏗️ Project Structure

```
src/
├── components/     # React components
├── contexts/       # React contexts (Auth, etc.)
├── lib/           # Utilities and Firebase config
├── pages/         # Page components
├── services/      # API services
├── types/         # TypeScript type definitions
└── utils/         # Helper functions
```

## 🔐 Privacy & Terms

The app includes comprehensive terms of service and privacy policy that users must accept during signup. Terms acceptance is tracked per user and only shown once.

## 📄 License

This project is private and proprietary.
