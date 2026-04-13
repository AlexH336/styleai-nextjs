# StyleAI

An AI-powered fashion shopping assistant built with Next.js 15 and the Vercel AI SDK. Users describe what they're looking for in natural language; the system searches live product data, scores results against personal style preferences, and streams back curated recommendations with interactive product cards.

---

## Overview

StyleAI connects a conversational AI layer (GPT-4o-mini) to a real-time product search pipeline (SerpAPI / Google Shopping). Rather than a generic chatbot, every product recommendation is passed through a deterministic scoring engine that ranks results by lifestyle relevance, rating, and semantic similarity to the user's preference profile. User interactions (likes, dislikes, clicks) continuously refine that profile via an EMA (Exponential Moving Average) update to a learned preference vector stored in the database.

### Core Capabilities

- **Natural language product search** — "find me casual summer dresses under €60" triggers a live Google Shopping search
- **Outfit generation** — breaks a request into coordinated pieces (top, bottom, shoes, accessories) and searches for each in parallel
- **Streaming responses** — AI text and product cards arrive progressively via the Vercel AI SDK streaming protocol
- **3-tier semantic cache** — exact query hash → vector similarity (pgvector RPC) → live SerpAPI fallback
- **Deterministic scoring engine** — ranks products by: lifestyle keyword match, rating, merchant preference, and semantic cosine similarity
- **Preference learning** — like/dislike interactions update a per-user `learned_embedding` via EMA; used as the dominant semantic signal on subsequent searches
- **Conversation persistence** — full message history with product data stored in Supabase; reconstructed on page reload
- **Style onboarding** — 3-step guided setup (gender → lifestyle category → budget) generates embedding vectors for cold-start personalisation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15.5.6, App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn/ui, `cn()` utility |
| Animations | Framer Motion (`motion/react`) |
| AI SDK | Vercel AI SDK v6 (`ai`, `@ai-sdk/react`) |
| AI Model | `gpt-4o-mini` via `@ai-sdk/openai` |
| Database | Supabase PostgreSQL + `pgvector` extension |
| Auth | Supabase Auth (email/password + RLS) |
| Product Search | SerpAPI (Google Shopping) |
| Embeddings | OpenAI `text-embedding-3-small` |
| Validation | Zod v4 |
| Notifications | Sonner |

---

## Recommendation Pipeline

```
User message → POST /api/chat/route.ts
  → Auth check + rate limit (monthly_search_count ≥ 15 = 429)
  → streamText({ model: gpt-4o-mini, tools, system prompt })
      ↓ Tool: searchProducts
        → 3-tier cache lookup
            1. Exact hash match (search_cache)
            2. pgvector semantic similarity RPC (threshold: 0.92)
            3. Live SerpAPI call → embed + cache result
        → scoreProducts()
            - Lifestyle keyword match  (weight: 2)
            - Rating score             (weight: 1.5 / 0.5)
            - Preferred merchant bonus (weight: 0.5)
            - Semantic cosine score    (weight: 8)
              Priority: query embedding → learned_embedding → MAX over preference_embeddings
      ↓ Tool: generateOutfit
        → Parallel searchProducts calls for each outfit piece
  → onFinish: collect products from steps[], save to messages table,
              increment monthly_search_count, generate conversation title
  → toUIMessageStreamResponse() + X-Conversation-Id header
```

### Preference Vector Architecture

Two separate embedding signals per user:

| Column | Type | Purpose |
|---|---|---|
| `preference_embeddings` | `jsonb` (array of vectors) | Cold-start — set during onboarding via StylePicker; MAX similarity used for scoring |
| `learned_embedding` | `jsonb` (single vector) | Live signal — updated via EMA on every like/dislike/click interaction |

EMA update formula: `val + direction × alpha × (product_embedding[i] - val)`

- Like: α = 0.2, direction = +1
- Click: α = 0.05, direction = +1
- Dislike: α = 0.1, direction = −1

---

## Project Structure

```
styleai-nextjs/
├── app/
│   ├── (auth)/              # Sign-in, sign-up, password reset
│   ├── api/chat/route.ts    # Main streaming route handler (streamText)
│   ├── chat/
│   │   ├── actions.ts       # Server actions: message CRUD, interaction logging, preference saving
│   │   └── page.tsx         # Chat page (server component, auth + data fetch)
│   ├── onboarding/          # 3-step onboarding flow (gender → lifestyle → budget)
│   └── pricing/
├── components/
│   ├── chat/
│   │   ├── ChatPage.tsx         # Main chat orchestrator (useChat hook)
│   │   ├── ChatWindow.tsx       # Message list + ScrollArea
│   │   ├── ChatInput.tsx        # Input field + mode selector
│   │   ├── MessageBubble.tsx    # Per-message renderer (markdown + product cards)
│   │   ├── ProductCard.tsx      # Product card with like/dislike/click tracking
│   │   ├── ProductCardSkeleton.tsx
│   │   ├── ThinkingIndicator.tsx
│   │   ├── StylePicker.tsx      # Onboarding style selection grid
│   │   └── Sidebar.tsx          # Conversation list
│   ├── onboarding/
│   │   ├── Onboarding.tsx            # Multi-step orchestrator
│   │   ├── LifestyleCategoryStep.tsx # Step: everyday / workwear / occasions / activewear
│   │   └── constants.ts
│   └── ui/                  # shadcn/ui primitives
├── lib/
│   ├── ai/
│   │   ├── tools.ts         # searchProducts + generateOutfit tool definitions
│   │   ├── chat-processor.ts
│   │   ├── embedding.ts     # OpenAI embedding (single + batch)
│   │   ├── similarity.ts    # Cosine similarity util
│   │   └── intent-helpers.ts
│   ├── search/
│   │   └── serp.ts          # SerpAPI + 3-tier cache logic
│   ├── scoring/
│   │   ├── score-products.ts  # Deterministic scorer
│   │   └── config.ts          # Weights, lifestyle keywords, budget ranges
│   └── mappings/
│       ├── color-mappings.ts
│       └── style-mappings.ts
├── contexts/
│   └── userContext.tsx      # useProfile() global user state
└── utils/supabase/
    ├── client.ts
    └── server.ts
```

---

## Database Schema

| Table | Purpose |
|---|---|
| `users` | Profile, onboarding status, rate limiting (`monthly_search_count`), preference vectors |
| `conversations` | Chat sessions, auto-generated titles |
| `messages` | Individual messages with `products` JSONB column for persisting product results |
| `search_cache` | 3-tier cache: `query_hash`, `query_embedding` (vector), `results` JSONB |
| `user_product_interactions` | Like/dislike/click events with product embedding snapshot |

All tables have RLS enabled and forced. Policies use `(select auth.uid())` to cache the JWT decode once per query.

---

## Setup

### Requirements

- Node.js 18+
- Supabase project with `pgvector` extension enabled
- OpenAI API key (GPT-4o-mini + text-embedding-3-small)
- SerpAPI key

### Installation

```bash
git clone <repository-url>
cd styleai-nextjs
npm install
cp .env.example .env.local
# Fill in environment variables
npm run dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
SERPAPI_API_KEY=
```

### Run Commands

```bash
npm run dev              # Development server
npm run build -- --turbopack  # Production build
npm run lint
```

---

## Architecture Notes

### Streaming (Vercel AI SDK)

The route handler at `app/api/chat/route.ts` uses `streamText` from the Vercel AI SDK. The client uses `useChat` from `@ai-sdk/react` with a `DefaultChatTransport` that injects `conversationId` and `mode` into every request body and reads the `X-Conversation-Id` response header to wire up a new conversation created server-side.

### Message Persistence & Hydration

Messages are saved to Supabase after each `onFinish` event. On conversation load, the client fetches history and reconstructs `UIMessage` objects. For messages that have saved products, a synthetic `tool-searchProducts` part is injected with `state: 'output-available'` so `MessageBubble` renders the product cards identically to a live streaming response.

### Chat Modes

Three modes selectable via `ChatInput`:

| Mode | Behaviour |
|---|---|
| `general_chat` | AI decides whether to call tools |
| `product_search` | Forces immediate `searchProducts` call |
| `outfit_generation` | Forces `generateOutfit` (parallel multi-item search) |

### Rate Limiting

`monthly_search_count` on the `users` table is checked before each request. Counts ≥ 15 return HTTP 429. The count is incremented in `onFinish` only if a search tool was actually used.

---

## Key Known Limitations

- `title_embedding` vectors are currently saved into `messages.products` JSONB — adds bandwidth overhead; should be stripped before DB insert
- Price parsing uses regex fallback (`replace(/[$,]/g, '')`) — should use SerpAPI's `extracted_price` field directly
- `handle_new_user` DB trigger may reference columns dropped during onboarding simplification — blocks new user signups until patched
- Scoring is additive-only (no penalisation for mismatches) — planned improvement

---

## License

Private / not licensed for distribution.
