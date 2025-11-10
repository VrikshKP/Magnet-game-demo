# 🐍 Snake Game - Earn & Redeem

A modern, mobile-friendly snake game built with Next.js where players earn coins and redeem exclusive coupons from top Indian brands.

## 🎮 Features

### Game Features
- **Classic Snake Gameplay**: Control the snake to collect food and grow longer
- **Coin System**: Earn 5 coins for each food collected
- **High Score Tracking**: Best performance saved locally
- **Pause/Resume**: Spacebar to pause (desktop) or on-screen button (mobile)
- **Confetti Celebration**: Animated celebration when game ends with coins earned

### Controls
- **Desktop**: Arrow keys to move, Space to pause
- **Mobile**: 
  - Swipe gestures (up/down/left/right)
  - On-screen directional buttons
  - Touch-friendly controls

### Coupon Store
- **Browse Coupons**: View discount coupons from popular Indian brands
- **Redeem with Coins**: Use earned coins to unlock coupons
- **Categories**: Electronics, Food Delivery, Grocery, Beauty, Home & Kitchen
- **Instant Code Generation**: Get unique coupon codes instantly
- **Direct Brand Links**: One-click copy code and visit brand website

### Supported Brands
1. **boAt** (15% OFF) - Audio products - 150 coins
2. **Portronics** (20% OFF) - Tech accessories - 120 coins
3. **Zepto** (₹100 OFF) - Grocery orders - 80 coins
4. **Swiggy** (₹150 OFF) - Food delivery - 100 coins
5. **BellaVita** (25% OFF) - Luxury perfumes - 200 coins
6. **Frido** (30% OFF) - Kitchen appliances - 180 coins

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play!

### Build for Production
```bash
npm run build
npm start
```

## 📱 User Flow

1. **Play Game** → Earn coins by collecting food (5 coins per food)
2. **Visit Store** → Browse available coupons from Indian brands
3. **Redeem Coupon** → Use earned coins to unlock discount coupons
4. **Get Code** → Receive unique coupon code instantly
5. **Use Discount** → Copy code and visit brand website to redeem

## 🎨 Design

- **Sophisticated Dark Theme**: Slate grays with emerald and gold accents
- **Mobile-First**: Fully responsive design
- **Bottom Navigation**: Easy access to Home and Store
- **Smooth Animations**: Confetti, transitions, and hover effects
- **Glassmorphism**: Modern backdrop blur effects

## 💾 Data Persistence

All game progress is saved locally:
- Total coins earned across all games
- Best score in a single game
- Redeemed coupons with codes

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: canvas-confetti
- **Storage**: localStorage

## 📝 License

MIT

---

Made with ❤️ for Indian gamers
