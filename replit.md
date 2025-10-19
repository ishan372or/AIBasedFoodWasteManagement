# Smart Food Tracker

## Overview
Smart Food Tracker is a comprehensive web application designed to help users manage their food inventory, prevent waste, and make a positive impact through donations. The app features intelligent expiry tracking, recipe recommendations, donation management, and detailed analytics.

## Project Structure

### Frontend (`client/`)
- **React + TypeScript** - Modern SPA with type safety
- **Tailwind CSS + Shadcn UI** - Beautiful, accessible component library
- **TanStack Query** - Efficient data fetching and caching
- **Wouter** - Lightweight routing
- **Recharts** - Data visualization for analytics
- **Date-fns** - Date manipulation and formatting

### Backend (`server/`)
- **Express.js** - RESTful API server
- **In-Memory Storage** - Fast prototyping with MemStorage
- **Mock ML Functions** - Simulated perishability calculations and OCR

### Shared (`shared/`)
- **Drizzle ORM** - Type-safe schema definitions
- **Zod** - Runtime validation

## Features

### 1. Dashboard
- Real-time statistics (total items, fresh, expiring, expired)
- Visual alerts for expiring and expired items
- Quick action buttons to add items or manage inventory
- Hero section with motivational messaging

### 2. Inventory Management
- Add items manually with name, quantity, category, dates
- Color-coded status indicators (green=fresh, orange=expiring, red=expired)
- Search and filter by category/status
- Automatic expiry calculation based on food category
- Delete items with confirmation

### 3. OCR & Image Upload
- Mock receipt/image upload interface
- Simulated OCR processing with AI-like experience
- Automatic item detection and categorization
- One-click addition of detected items

### 4. Recipe Recommendations
- Suggests recipes based on items expiring within 3 days
- Helps users consume food before it expires
- Mock recipe database with instructions

### 5. Donation System
- Browse nearby NGOs with accepted food categories
- Donate items directly from inventory
- Track donation history
- Mock location data with distance calculations

### 6. Analytics & Forecasting
- Visual charts showing consumed vs wasted vs donated
- Weekly and monthly waste forecasts
- Trend analysis with projections
- Percentage-based insights

## Design System

### Colors
- **Primary**: Fresh green (142 76% 36%) - represents freshness and sustainability
- **Status Fresh**: Green (142 76% 36%)
- **Status Expiring**: Orange (38 92% 50%)
- **Status Expired**: Red (0 84% 60%)

### Typography
- **Font Family**: Inter (clean, modern, excellent readability)
- **Mono**: JetBrains Mono (for dates, quantities)

### Layout
- Sidebar navigation (16rem width)
- Responsive design (mobile-first)
- Card-based UI with subtle shadows
- Consistent spacing (4, 6, 8, 12, 16, 24 units)

## Technical Implementation

### Mock ML Functions
1. **Perishability Calculation**: Maps food categories to typical shelf life
   - Dairy: 7 days
   - Meat/Poultry: 3 days
   - Seafood: 2 days
   - Vegetables: 5 days
   - Fruits: 7 days
   - Grains: 30 days
   - Canned: 365 days

2. **OCR Processing**: Simulates receipt scanning with random item detection
3. **Waste Forecasting**: Calculates projections based on current patterns

### Data Flow
1. User adds items → Storage
2. System calculates expiry dates → Auto-status updates
3. Items tracked through lifecycle → Analytics
4. Donations/consumption logged → Historical data

## API Endpoints

### Inventory
- `GET /api/inventory` - Get all items
- `POST /api/inventory` - Add new item
- `DELETE /api/inventory/:id` - Remove item

### Stats & Analytics
- `GET /api/stats` - Dashboard statistics
- `GET /api/analytics` - Waste analytics data

### Donations
- `GET /api/donations` - Donation history
- `POST /api/donations` - Record donation
- `GET /api/ngos` - List of NGOs

### OCR & Recommendations
- `POST /api/ocr/process` - Process uploaded image
- `GET /api/recipes` - Get recipe recommendations

## User Preferences
- Theme: Supports light and dark modes
- Design: Clean, modern, food-tech inspired
- Navigation: Sidebar-based with clear iconography
- Interactions: Smooth transitions, subtle hover effects

## Recent Changes
- Initial project setup (Oct 19, 2025)
- Complete schema definition for all data models
- Frontend implementation with all core pages
- Theme system with light/dark mode support
- Sidebar navigation with icons
- Beautiful empty states and loading indicators

## Architecture Decisions
1. **In-Memory Storage**: Chosen for MVP to enable fast prototyping
2. **Mock ML**: Allows full functionality without external dependencies
3. **Component-First**: Reusable, composable React components
4. **Type Safety**: End-to-end TypeScript with Zod validation
5. **Responsive Design**: Mobile-first approach with breakpoints

## Next Phase
- Backend API implementation
- Integration with frontend
- Sample data population
- End-to-end testing
- Polish and refinements
