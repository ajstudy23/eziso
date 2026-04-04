#!/bin/bash

echo "🚀 Setting up EZISO Application..."

# Navigate to client and install dependencies
cd client
echo "📦 Installing frontend dependencies..."
npm install react-router-dom axios zustand @headlessui/react @heroicons/react lucide-react recharts

# Install Tailwind CSS
echo "🎨 Installing Tailwind CSS..."
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

cd ..

# Setup server
echo "📦 Installing backend dependencies..."
cd server
npm init -y
npm install express cors sqlite3 bcryptjs jsonwebtoken dotenv multer date-fns

cd ..

echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  1. Backend:  cd server && node index.js"
echo "  2. Frontend: cd client && npm run dev"
