# StyleAI

AI-powered fashion shopping assistant that aggregates product data from retailers and provides intelligent outfit recommendations with natural language search.

## Overview

StyleAI eliminates the friction of online fashion shopping by aggregating product data (price, size, color, availability, sales, delivery time) from multiple retailers and providing intelligent recommendations through natural language queries.

**Core concept:**
- Aggregate real-time product data from fashion retailers (price, size, color, material, sale status, delivery time)
- Enable natural language search: *"black t-shirt under €30 with delivery in 3 days"*
- Provide occasion-based recommendations: *"beach wedding in summer"*, *"mountain wedding"*, *"spring casual"*
- Suggest complete outfit combinations based on user's existing wardrobe: *"I have black cargo pants, find me a hoodie and t-shirt in my style and budget"*
- Show "Top 3 recommendations" with explanations of why each item fits the user's needs

**Current implementation:**
The application currently focuses on user profile management, style preference onboarding, and the chat interface foundation. Product aggregation and retailer integration are planned for future phases.

**Implemented features:**
- User authentication and profile management
- Multi-step onboarding for style preferences (gender, age, style goals, color palettes, budget)
- AI chat interface foundation for natural language fashion queries
- Cookie consent management with persistent user preferences
- Dark mode support

**Planned features:**
- Retailer product data aggregation (price, size, color, material, availability, sales)
- Smart filtering (size, color, price range, material, sale status, delivery time)
- Natural language search with AI interpretation
- Occasion-based outfit recommendations (weddings, seasons, events)
- Combination suggestions based on existing wardrobe items
- "Top 3" intelligent recommendations with reasoning

## Requirements

- Node.js 18.x or later
- pnpm (or npm/yarn)
- Supabase account with PostgreSQL database
- Environment variables (see Configuration)

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd styleai-nextjs

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
pnpm dev
```

Access the application at `http://localhost:3000`.

## Configuration

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database Setup

The application requires a PostgreSQL database with specific schema and security policies. See `docs/DATABASE_SETUP.md` for:

- Table schema for `public.users`
- Row Level Security (RLS) policies
- Database triggers for profile creation and field protection
- Migration scripts

Key database features:
- Auto-profile creation on signup via `handle_new_user` trigger
- Protected fields (premium status, Stripe data) enforced at database level
- RLS policies ensuring users can only access their own data

## Project Structure

```
styleai-nextjs/
├── app/
│   ├── (auth)/              # Authentication routes (sign-in, sign-up, password reset)
│   ├── chat/                # AI chat interface
│   ├── onboarding/          # User onboarding flow
│   ├── pricing/             # Pricing and subscription pages
│   ├── layout.tsx           # Root layout with metadata and providers
│   └── page.tsx             # Landing page
├── components/
│   ├── chat/                # Chat UI components (sidebar, messages, input)
│   ├── onboarding/          # Multi-step onboarding components
│   ├── toasts/              # Toast notification system
│   ├── ui/                  # Radix UI primitives and styled components
│   └── [feature].tsx        # Page-level feature components
├── contexts/
│   └── userContext.tsx      # React context for user state
├── lib/
│   ├── actions.ts           # Server actions (cookie consent, etc.)
│   └── utils.ts             # Utility functions
├── utils/supabase/
│   ├── client.ts            # Client-side Supabase instance
│   ├── server.ts            # Server-side Supabase instance
│   └── middleware.ts        # Auth and onboarding checks
└── docs/                    # Technical documentation
```

## Key Features

### Authentication
- Email/password authentication via Supabase Auth
- Email confirmation flow
- Password reset functionality
- Middleware-based route protection

### Onboarding
- 6-step guided setup: Welcome, Age Range, Style Goals, Style Vibes, Color Palettes, Budget
- Data persisted to `public.users` table
- Optional skip with reminder toast
- Framer Motion animations for smooth transitions

### Chat Interface
- Real-time AI conversation (UI implementation complete)
- Message history stored per conversation
- Mobile-responsive sidebar with conversation management
- User profile display with settings modal

### Cookie Consent
- Persistent consent tracking in database (`users.cookie_status` enum)
- Server actions for accept/decline operations
- Toast-based UI with glassmorphism styling
- Handles authenticated and non-authenticated users

## Development

```bash
# Development with Turbopack
pnpm dev

# Production build
pnpm build

# Start production server
pnpm start

# Lint
pnpm lint
```

The project uses:
- **Next.js 15.5.6** with App Router and Turbopack
- **React 19** with Server Components
- **TypeScript** with strict mode enabled
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Radix UI** for accessible component primitives
- **Sonner** for toast notifications
- **Supabase** for auth and database
- **Zod** for schema validation

## Architecture Notes

### Server/Client Boundary
- Layouts and pages are Server Components by default
- Client Components marked with `"use client"` directive
- Server Actions handle mutations (authentication, profile updates)
- Supabase client/server utilities enforce correct usage patterns

### Middleware
The middleware (`middleware.ts`) runs on every request to:
- Refresh Supabase auth session
- Check user authentication status
- Verify onboarding completion (redirects incomplete users to `/onboarding`)
- Log non-authenticated access attempts

### Type Safety
- TypeScript strict mode enforced
- Zod schemas for runtime validation
- Type guards for onboarding data completeness
- Supabase types generated from database schema

## License

[License information not provided]

## Contributing

[Contribution guidelines not provided]

