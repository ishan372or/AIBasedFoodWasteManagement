# Smart Food Tracker - Design Guidelines

## Design Approach

**Selected Approach:** Design System-inspired with Food Tech Influences
**Primary References:** Notion (clean productivity), Figma (intuitive dashboards), food delivery apps (warmth, approachability)
**Core Principle:** Information clarity meets visual warmth - creating a calming, efficient experience for preventing food waste

---

## Color Palette

### Light Mode
- **Background:** 0 0% 98% (near-white for clean feeling)
- **Surface:** 0 0% 100% (pure white cards)
- **Primary Brand:** 142 76% 36% (fresh green, evokes freshness/sustainability)
- **Status Colors:**
  - Fresh: 142 76% 36% (vibrant green)
  - Expiring Soon: 38 92% 50% (warm orange)
  - Expired: 0 84% 60% (clear red)
- **Text Primary:** 0 0% 9%
- **Text Secondary:** 0 0% 45%

### Dark Mode
- **Background:** 222 47% 11%
- **Surface:** 217 33% 17%
- **Primary Brand:** 142 76% 42% (brighter for dark bg)
- **Status Colors:** (same H values, adjusted L for dark mode)
  - Fresh: 142 70% 45%
  - Expiring Soon: 38 92% 55%
  - Expired: 0 84% 65%

---

## Typography

**Font Stack:** 
- Primary: 'Inter' (Google Fonts) - clean, modern, excellent readability for data
- Monospace: 'JetBrains Mono' for dates/quantities

**Scale:**
- Hero/Dashboard Title: text-4xl font-bold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Captions/Meta: text-sm text-secondary (14px)
- Tiny Labels: text-xs (12px)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Tight spacing: p-2, gap-2 (for compact lists)
- Standard spacing: p-4, gap-4 (for cards)
- Section spacing: py-8, py-12, py-16 (for page sections)

**Grid System:**
- Dashboard: 12-column responsive grid
- Mobile: Single column, stack all elements
- Tablet: 2-column for cards (md:grid-cols-2)
- Desktop: 3-4 columns for item grids (lg:grid-cols-3, xl:grid-cols-4)

**Container Widths:**
- Main content: max-w-7xl mx-auto px-4
- Forms/focused content: max-w-2xl

---

## Component Library

### Navigation
- **Sidebar Navigation** (desktop): Fixed left sidebar (w-64), dark surface with primary accent for active items
- **Mobile Navigation:** Bottom tab bar with 4-5 key sections (Dashboard, Inventory, Add Item, Donations, Analytics)
- **Top Bar:** Logo left, user profile/settings right, search bar center on desktop

### Dashboard Components

**Stats Cards:**
- Grid of 3 cards showing: Total Items, Expiring Soon (orange accent), Expired (red accent)
- Large number display (text-3xl font-bold) with icon and label
- Subtle shadow, rounded corners (rounded-lg)

**Item List/Grid:**
- Card-based layout with left color bar indicating status (4px wide, full height)
- Item image thumbnail (if available) on left
- Item name (font-semibold), quantity, purchase date stacked
- Expiry date with countdown badge
- Quick action buttons (edit, donate, delete) on hover/tap

**Charts & Analytics:**
- Use Chart.js or similar library
- Donut/Pie chart for Consumed vs Wasted vs Donated (vibrant colors)
- Bar chart for weekly/monthly trends
- Cards with white/surface background, generous padding (p-6)

### Forms

**Add Item Form:**
- Clean vertical layout with labels above inputs
- Input fields: rounded-md border focus:ring-2 focus:ring-primary
- File upload area: Dashed border, drag-and-drop zone with icon
- Primary button: Full width on mobile, auto width on desktop

**Receipt Upload:**
- Large drop zone with camera icon
- Preview uploaded image with detected items overlay
- Confirmation list before adding to inventory

### Donation Interface
- Card layout showing mock NGO list
- Each NGO card: Name, distance (mock), food types accepted
- "Donate" button with item selection modal
- Donation history timeline below

### Alerts & Notifications
- Toast notifications (top-right, slide-in animation)
- Dashboard alert banner for critical items (red background, white text)
- Badge counters on navigation items showing expiring items count

---

## Animations

**Minimal, Purposeful Only:**
- Page transitions: Subtle fade (200ms)
- Card hover: Slight lift with shadow (transform: translateY(-2px))
- Chart animations: Data entry animations on load
- Status changes: Color transition (300ms ease)

---

## Images

**Hero Section:** No traditional hero - Dashboard-first approach
- **Dashboard Banner:** Small illustrated header (200px height) showing fresh produce illustrations, welcoming message "Your Food, Zero Waste"
- **Empty States:** Friendly illustrations when no items in inventory (e.g., empty fridge illustration)
- **Item Thumbnails:** Placeholder food category icons/images (64x64px) for items without photos
- **NGO Cards:** Generic charity/food bank icons
- **Analytics Section:** Optional decorative vegetables/fruits background pattern (very subtle, low opacity)

**Image Treatment:** Rounded corners (rounded-lg), subtle shadows, always with alt text

---

## Accessibility & Quality

- Minimum contrast ratio: 4.5:1 for text
- All interactive elements: Minimum 44x44px touch target
- Form inputs: Clear labels, error states with red border + message
- Status indicators: Never rely on color alone - use icons + text
- Keyboard navigation: Clear focus states (ring-2 ring-primary)
- Dark mode: Consistent implementation across all components including form inputs

---

## Page-Specific Layouts

**Dashboard:** 
- Top stats row (3 cards)
- Expiring items list (priority visibility)
- Quick add item button (floating action button, bottom-right on mobile)
- Analytics preview (smaller charts)

**Inventory Page:**
- Search/filter bar (category, status, date range)
- Grid view toggle with list view option
- Bulk action toolbar when items selected

**Add Item Page:**
- Centered form layout (max-w-2xl)
- Two-path design: Manual entry OR Upload receipt tabs
- Sample data examples for first-time users

**Analytics Page:**
- Full-width charts
- Time range selector (week/month/year)
- Export data button
- Comparison metrics (this week vs last week)

**Donations Page:**
- Map view (mock) showing nearby NGOs
- Donation history cards
- Quick donate floating action

---

**Critical Success Factors:** 
1. Color-coding must be immediately obvious (bold, not subtle)
2. Dashboard must load feeling "full" with sample data
3. Mobile experience prioritizes quick item addition
4. Charts should feel informative, not overwhelming
5. Overall aesthetic: Fresh, clean, optimistic about preventing waste