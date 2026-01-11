# Expance - Personal Finance Tracker

## Overview

Expance is a full-featured personal finance tracking application built with React, TypeScript, and Firebase. The application helps users manage their income, expenses, bills, and financial insights through an intuitive dashboard with AI-powered analytics. It features a modern, responsive design with dark mode support, real-time data synchronization, and comprehensive financial reporting capabilities.

The application is designed as a single-page application (SPA) using React Router for navigation, with Firebase handling authentication, real-time database operations, and user data persistence. The UI emphasizes visual clarity with charts, animations, and a glass-morphism design aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- React 18.3 with TypeScript for type-safe component development
- Vite as the build tool for fast development and optimized production builds
- React Router DOM (v6) for client-side routing and navigation

**State Management**
- Context API for global state (Auth, Theme, Currency)
- Local component state with React hooks
- Real-time data synchronization via Firebase listeners in useEffect hooks

**UI & Styling**
- Tailwind CSS for utility-first styling with custom theme extensions
- Framer Motion for animations and page transitions
- Custom color palette with primary indigo/blue tones and dark mode support
- Responsive design with mobile-first approach

**Component Structure**
- Page components: Dashboard, Transactions, Reports, Bills, Calendar, Profile, Settings
- Reusable UI components: Modals, Cards, Dropdowns, Forms
- Specialized components: AI Insights Panel, Credit Card Manager, Notification System
- Layout wrapper with animated sidebar navigation

### Authentication & User Management

**Firebase Authentication**
- Email/password authentication with email verification requirement
- Password reset functionality
- Multi-step sign-up flow collecting user profile, address, and security information
- Protected routes requiring authentication and email verification
- User session persistence across page reloads

**User Data Model**
- User profile stored in Firestore with personal information
- User-specific settings (currency preference, monthly budget, payment methods)
- Security questions for account recovery

### Data Storage & Structure

**Firestore Database Schema**
- `/users/{userId}` - User profile and metadata
- `/users/{userId}/transactions` - Income and expense records
- `/users/{userId}/bills` - Recurring and one-time bills
- `/users/{userId}/notifications` - User notifications and alerts
- `/users/{userId}/settings/preferences` - User preferences and settings
- `/users/{userId}/settings/creditCards` - Stored credit card information

**Transaction Schema**
- Fields: amount, type (income/expense), category, description, date, currency, paymentMethod, company
- Indexed by: userId, type, category, date for efficient querying
- Real-time listeners for instant UI updates

**Bill Schema**
- Fields: title, amount, category, dueDate, status (paid/pending/overdue), currency, frequency
- Automated status updates based on due dates
- Bill notification system with configurable alerts

### Real-time Features

**Live Data Synchronization**
- Firestore onSnapshot listeners for transactions, bills, and notifications
- Automatic UI updates when data changes in the database
- Optimistic UI updates with error rollback

**Notification System**
- Real-time notifications for upcoming and overdue bills
- Audio notifications with sound playback
- Visual notification badge with unread count
- Notification filtering (all, unread, bills, system)
- Deep linking to related entities (e.g., bill details from notification)

### AI-Powered Insights

**Machine Learning Integration**
- TensorFlow.js for client-side ML predictions
- Regression analysis for expense forecasting
- Spending pattern analysis by category
- Budget tracking with overspending alerts
- Smart recommendations based on historical data

**Insight Generation**
- Identifies high-spending categories (>30% of total expenses)
- Compares current vs. previous month spending trends
- Predicts future expenses based on historical patterns
- Generates actionable insights with priority levels
- Budget adherence monitoring with visual feedback

### Currency Management

**Multi-Currency Support**
- Support for 9 major currencies (USD, EUR, GBP, JPY, AUD, CAD, CHF, CNY, INR)
- Currency conversion with static exchange rates relative to USD
- User-selected default currency stored in preferences
- Currency formatting based on user's selection
- Amount conversion between different currencies for transactions

### Reporting & Analytics

**Visualization Library**
- Recharts for interactive charts (Bar, Pie, Area, Line)
- Responsive chart containers adapting to screen size
- Custom tooltips and legends

**Report Types**
- Expense by category breakdown
- Income by category analysis
- Cash flow trends over time
- Savings rate calculation
- Customizable time periods (7d, 30d, 90d, 365d, all-time)

### Mobile Optimizations

**Touch Gestures**
- Pull-to-refresh functionality for data updates
- Swipe gestures for navigation (custom hooks)
- Touch-optimized UI components

**Responsive Design**
- Collapsible sidebar on mobile devices
- Touch-friendly button sizes and spacing
- Mobile menu overlay for navigation
- Viewport-adjusted modals and dropdowns

### Theme System

**Dark Mode Support**
- System-wide dark mode toggle
- Theme preference persistence in localStorage
- CSS custom properties for dynamic theming
- Smooth theme transitions with Tailwind's dark mode class strategy

### Error Handling & Loading States

**Error Boundary**
- Global error boundary component catching React errors
- User-friendly error display with recovery options
- Graceful degradation when errors occur

**Loading States**
- Skeleton screens for data-heavy components
- Spinner indicators for async operations
- Progressive loading for better perceived performance

## External Dependencies

### Firebase Services
- **Firebase Auth** - User authentication and session management
- **Firestore Database** - NoSQL real-time database for all application data
- **Firebase Analytics** - Usage analytics and user behavior tracking (optional based on browser support)
- **Firestore Indexes** - Composite indexes defined in firestore.indexes.json for complex queries (transactions by type+date, category+date, userId+createdAt; bills by userId+dueDate; notifications by userId+read+createdAt)

### Third-Party Libraries
- **Recharts** - Chart visualization library for financial reports
- **date-fns** - Date manipulation and formatting
- **react-day-picker** - Calendar component for date selection
- **react-hot-toast** - Toast notification system for user feedback
- **Framer Motion** - Animation library for smooth UI transitions
- **Lucide React** - Icon library for consistent iconography
- **TensorFlow.js** - Machine learning for expense predictions
- **regression** - Statistical regression analysis for trend predictions

### UI Component Libraries
- **Headless UI** - Unstyled, accessible UI components (@headlessui/react)
- Custom components built on Tailwind CSS

### Development Tools
- **ESLint** - Code linting with React-specific rules
- **TypeScript** - Static type checking
- **PostCSS** - CSS processing with Tailwind and Autoprefixer
- **Vite** - Development server configured for Replit environment with custom host/port settings

### External Assets
- Google Fonts (Poppins, Inter) for typography
- Icons8 for favicon
- Custom notification sound hosted externally (planetsoftweb.com)
- Card network logos (Visa, Mastercard, Amex, Discover) via SVG

### Replit-Specific Configuration
- Vite server configured for Replit's environment (host: 0.0.0.0, port: 5000)
- Allowed hosts: .replit.dev, .repl.co
- HMR client port set to 443 for Replit's proxy