# KrishnaKosh - Divine Treasury (Personal Finance Tracker)

## Overview
KrishnaKosh is a full-featured personal finance tracker mobile app with a rich Lord Krishna divine theme. It's a frontend-only Expo React Native app using AsyncStorage/localStorage for data persistence.

## Tech Stack
- **Frontend**: Expo SDK 54 + React Native + TypeScript
- **Navigation**: expo-router (file-based tab navigation)
- **Storage**: AsyncStorage (native) / localStorage (web) via custom wrapper
- **Charts**: Custom SVG charts (react-native-svg)
- **Fonts**: Playfair Display (headings), Poppins (body) via expo-google-fonts
- **Date Handling**: date-fns

## Theme
- Primary Background: #0B1F4A (deep peacock blue)
- Card Background: #112255 with gold border glow
- Gold Accent: #F5C518
- Lotus Pink: #E8748A
- Cream Text: #FDF3E3

## Features

### 1. Dashboard
- 4 hero stat cards: Total Spent, Daily Average, This Week, Budget Remaining
- Interactive donut chart (category breakdown)
- Weekly bar chart (Mon-Sun)
- Budget progress bars (green/orange/red)
- Monthly trend line chart
- Highest spending category badge
- Animated card entrances (fade-in + slide-up)

### 2. Expense Entry Form
- Date input (DD/MM/YYYY, default today)
- Category picker modal (select existing or create new on-the-fly)
- Amount input (₹ Indian Rupee)
- Optional note/description
- Toast notification on success

### 3. Expense List
- Month filter (last 6 months)
- Category filter (multi-select chips)
- Edit modal (pre-filled with expense data)
- Delete with confirmation
- Sorted by most recent date

### 4. Budget System
- Global monthly budget limit
- Per-category budget limits
- Progress bars with color logic: Green (<60%), Orange (60-90%), Red (>90%)
- Add/Update/Remove budgets

### 5. Category Management
- 9 pre-loaded default categories: Food, Travel, Shopping, Entertainment, Health, Education, Bills, Fuel, Other
- Add custom categories (auto-assigned unique colors)
- Delete custom categories (expenses moved to "Other")

## Data
- Persisted via AsyncStorage/localStorage
- 8 seed expenses + 4 default budgets on first launch
- No backend required

## Navigation
5-tab bottom navigation:
1. Dashboard (analytics icon)
2. Expenses (receipt icon)
3. Add (raised golden + button)
4. Budget (wallet icon)
5. Tags/Categories (tag icon)
