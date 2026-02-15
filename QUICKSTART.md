# 🚀 Quick Start Guide

## ✅ Code Pushed to GitHub

**Repository**: https://github.com/santhoshworks/cricket-tournament-app

All code has been successfully pushed!

---

## 📋 Prerequisites to Install

### 1. Install PostgreSQL

**macOS** (using Homebrew):
```bash
brew install postgresql@14
brew services start postgresql@14

# Add to PATH
echo 'export PATH="/opt/homebrew/opt/postgresql@14/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows**:
Download and install from https://www.postgresql.org/download/windows/

### 2. Install Node.js & pnpm

**Node.js** (if not installed):
```bash
# macOS
brew install node

# Or download from: https://nodejs.org/
```

**pnpm**:
```bash
npm install -g pnpm
```

### 3. Install Expo CLI (for mobile)

```bash
npm install -g @expo/cli
```

---

## 🎯 Start the Application (3 Steps)

### Step 1: Setup Database

```bash
# Create PostgreSQL user
psql postgres << EOF
CREATE USER cricket WITH PASSWORD 'cricket123';
ALTER USER cricket CREATEDB;
EOF

# Create database
createdb cricket_tournament

# Grant privileges
psql postgres << EOF
GRANT ALL PRIVILEGES ON DATABASE cricket_tournament TO cricket;
EOF
```

### Step 2: Install Dependencies & Seed Data

```bash
# From project root
cd cricket-tournament-app

# Install all dependencies
pnpm install

# Seed the database with sample data
cd apps/api
pnpm db:seed
```

**You should see**:
```
✅ Database seeded successfully!

📊 Summary:
   - 3 organizations
   - 7 users
   - 4 tournaments
   - 12 teams
   - 7 matches
   - 11 players

👤 Test Accounts:
   Email: admin@cricket.com
   Email: scorer1@cricket.com
   Email: user@cricket.com
   Password: Cricket123! (all accounts)
```

### Step 3: Start the Servers

**Terminal 1 - Start API** (backend):
```bash
cd apps/api
pnpm dev
```

Wait for:
```
[Nest] Application successfully started
API running on: http://localhost:3000
API Documentation: http://localhost:3000/api/docs
```

**Terminal 2 - Start Mobile App**:
```bash
cd apps/mobile
pnpm start
```

You'll see a QR code. Choose one option:
- Press **`a`** for Android emulator
- Press **`i`** for iOS simulator (macOS only)
- **Scan QR code** with Expo Go app on your phone

---

## 📱 Test on Your Phone

1. **Install Expo Go**:
   - iOS: https://apps.apple.com/app/expo-go/id982107779
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent

2. **Scan QR Code** shown in Terminal 2

3. **App will load** on your phone!

---

## 🧪 Test the App

### 1. Login
- Email: `admin@cricket.com`
- Password: `Cricket123!`

### 2. Explore Features
- **Dashboard**: See live matches
- **Tournaments**: View Mumbai Premier League 2026
- **Scoring**: Start scoring a live match
- **Analytics**: View match statistics
- **Profile**: See player stats

### 3. Test Live Scoring
1. Go to **Scoring** tab
2. Select a scheduled match
3. Complete toss
4. Select playing XI
5. Start scoring!

---

## 🔍 View API Documentation

Open browser: **http://localhost:3000/api/docs**

Interactive Swagger UI with all endpoints!

---

## 📊 Database Contents

The seeder created:

### Organizations
- Mumbai Cricket Association
- Chennai Cricket Club
- Bangalore Premier League

### Tournaments
- **Mumbai Premier League 2026** (Active) - 4 teams, 6 matches
- Chennai Super Cup 2026 (Draft)
- Bangalore Champions Trophy (Active)
- All-Star T20 Challenge (Scheduled)

### Test Users
| Email | Role | Password |
|-------|------|----------|
| admin@cricket.com | Admin | Cricket123! |
| scorer1@cricket.com | Scorer | Cricket123! |
| scorer2@cricket.com | Scorer | Cricket123! |
| organizer@cricket.com | Organizer | Cricket123! |
| user@cricket.com | User | Cricket123! |

### Teams
- Mumbai Indians, Delhi Capitals, Kolkata Knights, Punjab Kings
- Chennai Super Kings, Royal Challengers, Hyderabad Sunrisers, Rajasthan Royals
- Bangalore Blasters, Mysore Warriors, Hubli Tigers, Mangalore Mavericks

---

## 🛠️ Useful Commands

```bash
# Reset database (drops and recreates with seed data)
cd apps/api
pnpm db:reset

# Run tests
cd apps/mobile
pnpm test

# View database
psql cricket_tournament
\dt                    # List tables
SELECT * FROM users;   # View users
SELECT * FROM tournaments;
\q                     # Exit
```

---

## 🐛 Troubleshooting

### "Database does not exist"
```bash
createdb cricket_tournament
cd apps/api && pnpm db:seed
```

### "Port 3000 already in use"
```bash
lsof -i :3000
kill -9 <PID>
```

### "PostgreSQL connection failed"
```bash
# Check PostgreSQL is running
brew services list

# Start PostgreSQL
brew services start postgresql@14
```

### "pnpm not found"
```bash
npm install -g pnpm
```

---

## 📚 Full Documentation

- **Setup Guide**: [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)
- **API Docs**: [docs/api/README.md](docs/api/README.md)
- **Testing**: [docs/TESTING.md](docs/TESTING.md)
- **Main README**: [README.md](README.md)

---

## 🎉 You're All Set!

The cricket tournament app is now running locally with:
- ✅ Backend API at http://localhost:3000
- ✅ Mobile app in Expo
- ✅ Sample data loaded
- ✅ Ready to test!

**Enjoy! 🏏**
