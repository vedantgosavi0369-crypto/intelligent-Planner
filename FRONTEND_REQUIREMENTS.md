# Page-Wise Frontend Requirements

This document outlines the UI/UX and frontend architectural requirements for the Voyager application, organized by page. The design must emulate a modern "Stitch" design system—focusing on a premium, light-themed, glassmorphic aesthetic—without relying directly on Stitch-generated code.

## Global Layout & Navigation (Across All Pages)
- **TopAppBar**: A sleek, glassmorphic (`backdrop-filter: blur(12px)`) top navigation bar. Includes branding on the left and user profile access/actions on the right. Must be sticky and layered above page content.
- **BottomNavBar (Mobile)**: A sticky bottom navigation bar for core routing (Dashboard, Discovery, Itinerary, Navigation). 
- **Typography & Colors**: Use modern Google Fonts (e.g., **Inter** or **Outfit**). Use vibrant primary colors (blues/corals) against soft, dynamic or gradient backgrounds. Text should be high-contrast.
- **Glassmorphism Base**: All cards, modals, and containers should use semi-transparent white backgrounds (`rgba(255, 255, 255, 0.7)`) with subtle shadows and rounded corners (`border-radius: 16px` to `24px`).

---

## 1. Splash Page (`Splash.jsx`)
- **Purpose**: First impression and branding introduction.
- **Design Elements**: 
  - Full-screen dynamic gradient background or high-quality travel background image.
  - Large, bold typography for the app title (Voyager) and a catchy subtitle.
  - A prominent "Get Started" primary button with hover scaling and a soft shadow.
  - Smooth fade-in or slide-up micro-animations on load.

## 2. Authentication (`Auth.jsx`)
- **Purpose**: Login and Signup flows.
- **Design Elements**:
  - Centered glassmorphic card container over a vibrant background.
  - Input fields must have transparent backgrounds with solid bottom borders or fully rounded styles, featuring a smooth focus state (glowing outline).
  - Clear toggle between "Login" and "Sign Up".
  - Submit buttons must use the primary brand color and have a disabled state while loading.

## 3. Onboarding (`Onboarding.jsx`)
- **Purpose**: Collect user travel style preferences.
- **Design Elements**:
  - Multi-step wizard layout with a progress indicator.
  - Large, interactive glassmorphic cards/buttons for selecting preferences (e.g., Adventure, Relaxation, Culture) that highlight prominently when selected.
  - Smooth transitions between onboarding steps (using Framer Motion).

## 4. Dashboard (`Dashboard.jsx`)
- **Purpose**: High-level overview of upcoming trips and recent activity.
- **Design Elements**:
  - Greeting header with the user's name.
  - "Upcoming Trip" glass card, showing key details like dates, locations, and a thumbnail.
  - Quick action buttons (e.g., "Plan New Trip", "Discover Places").
  - Clean, airy layout using CSS Grid for responsive card alignment.

## 5. Discovery (`Discovery.jsx`)
- **Purpose**: Finding and saving places of interest using maps and lists.
- **Design Elements**:
  - **Split Layout (Desktop) / Stacked (Mobile)**: An interactive Leaflet map on one side and a list of discoverable places on the other.
  - **Search Bar**: Prominent, pill-shaped search input at the top of the list view.
  - **Place Cards**: Glassmorphic cards featuring image thumbnails, titles, ratings, and a clear "Save" or "Add" icon button.
  - Hover effects on cards that highlight the corresponding marker on the map.

## 6. Itinerary Builder (`ItineraryBuilder.jsx`)
- **Purpose**: Organizing saved places into a structured, day-by-day plan.
- **Design Elements**:
  - **Drag-and-Drop Interface**: Smooth dragging interactions for waypoints using `@hello-pangea/dnd`.
  - **Day Headers**: Clearly separated days or categories.
  - **Waypoint Items**: Sleek row items with grab handles, icons, and delete actions. Dragging an item should elevate it with a stronger shadow.
  - Map view toggling to preview the route for the planned itinerary.

## 7. Navigation (`Navigation.jsx`)
- **Purpose**: Live route visualization and turn-by-turn or path guidance.
- **Design Elements**:
  - Full-screen map focus.
  - Floating, glassmorphic UI panels overlaid on the map to display next directions, ETA, and distance.
  - High-contrast route lines drawn on the Leaflet map.
  - A prominent "Start/Stop Navigation" floating action button (FAB) at the bottom.

## 8. Profile (`Profile.jsx`)
- **Purpose**: User settings, past trips, and preference management.
- **Design Elements**:
  - User avatar and basic info at the top.
  - Tabbed or list layout for settings and history.
  - Toggle switches and stylized inputs for editing details.
  - A clear, styled "Log Out" button (often secondary or ghost style).

---

## Technical & UX Guidelines (For All Pages)
- **Component Reusability**: Ensure UI elements like buttons, glass panels, and inputs are built as reusable components.
- **Micro-animations**: Use Framer Motion for page transitions and interactive element feedback (clicks, hovers).
- **Responsiveness**: All pages must flawlessly scale down to mobile views. The Discovery and Itinerary split views must collapse into tabbed or stacked views on small screens.
