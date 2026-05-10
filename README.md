# StyleAI

An AI-powered fashion shopping assistant built with Next.js 15 and the Vercel AI SDK. Users describe what they're looking for in natural language; the system searches live product data, scores results against personal style preferences, and streams back curated recommendations with interactive product cards.

---

## Overview

StyleAI connects a conversational AI layer (gpt-5.4-mini) to a real-time product search pipeline (SerpAPI / Google Shopping). Every product recommendation is passed through a deterministic scoring engine that ranks results by lifestyle relevance, rating, and semantic similarity to the user's preference profile. Each product image is then analysed by an AI vision step that extracts a structured garment description, which is injected into the model context alongside the product data. User interactions (likes, dislikes, clicks) continuously refine the preference profile via an EMA (Exponential Moving Average) update to a learned preference vector stored in the database.

### Core Capabilities

- **Natural language product search** — "find me casual summer dresses under €60" triggers a live Google Shopping search
- **Outfit generation** — breaks a request into coordinated pieces (top, bottom, shoes, accessories) and searches for each in parallel
- **AI vision enrichment** — each product image is analysed by the model; a structured `visual_description` (garment type, colours, style, key attributes) is attached before the results reach the main model
- **Streaming responses** — AI text and product cards arrive progressively via the Vercel AI SDK streaming protocol
- **3-tier semantic cache** — exact query hash → vector similarity (pgvector RPC, threshold 0.85) → live SerpAPI fallback
- **Deterministic scoring engine** — ranks products by: lifestyle keyword match, rating, merchant preference, and semantic cosine similarity (additive blend of query + preference signals)
- **Preference learning** — like/dislike interactions update a per-user `learned_embedding` via EMA; blended into the semantic score on subsequent searches
- **Conversation persistence** — full message history with product data stored in Supabase; reconstructed on page reload
- **Style onboarding** — 3-step guided setup (gender → lifestyle category → budget) generates embedding vectors for cold-start personalisation
- **Admin dashboard** — `/admin` page showing DB stats, OpenAI token usage (30-day), and SerpAPI call counts

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15.5.6, App Router |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn/ui, `cn()` utility |
| Animations | Framer Motion (`motion/react`) |
| AI SDK | Vercel AI SDK v6 (`ai`, `@ai-sdk/react`) |
| AI Model | `gpt-5.4-mini` via `@ai-sdk/openai` |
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
  → createChatTools(userId)
  → stripHeavyFieldsFromMessages() — strip maxPrice from prior tool inputs,
      strip title_embedding/scoreBreakdown from prior tool outputs
  → streamText({ model: gpt-5.4-mini, tools, system prompt })
      ↓ Tool: searchProducts
        → 3-tier cache lookup
            1. Exact hash match (search_cache)
            2. pgvector semantic similarity RPC (threshold: 0.85)
            3. Live SerpAPI call → embed + cache result
        → scoreProducts()
            - Lifestyle keyword match  (weight: 2)
            - Rating score             (weight: 1.5 / 0.5)
            - Preferred merchant bonus (weight: 0.5)
            - Semantic cosine score    (weight: 8, additive blend):
                query_embedding × 1.0
                + learned_embedding × 0.25   (if exists)
                + max(preference_embeddings) × 0.20  (cold-start only, no learned_embedding)
        → top 5 results
        → AI vision: extractGarmentDescription() for each product image
        → visual_description injected into client products
      ↓ Tool: generateOutfit
        → Parallel searchProducts + scoreProducts + vision for each outfit piece
        → top result per category returned
  → onFinish: getStoredProducts() from closure,
              deduplicate by product_id,
              stripInternalFields() before DB write (no embeddings/scoreBreakdown in messages table),
              write prompt_tokens + completion_tokens + serp_calls to messages row,
              increment monthly_search_count if tool was used,
              generate conversation title on first turn
  → toUIMessageStreamResponse() + X-Conversation-Id header
```

### Preference Vector Architecture

Two separate embedding signals per user:

| Column | Type | Purpose |
|---|---|---|
| `preference_embeddings` | `jsonb` (array of vectors) | Cold-start — set during onboarding via StylePicker; MAX similarity used as a 20% blend in scoring |
| `learned_embedding` | `jsonb` (single vector) | Live signal — updated via EMA on every like/dislike/click interaction; blended in at 25% weight |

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
│   ├── admin/
│   │   ├── page.tsx         # Admin dashboard (DB stats, OpenAI usage, SERP usage)
│   │   └── api/
│   │       ├── db-stats/route.ts
│   │       ├── openai-usage/route.ts
│   │       └── serp-usage/route.ts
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
│   │   ├── vision.ts        # AI vision: extractGarmentDescription() per product image
│   │   ├── chat-processor.ts
│   │   ├── embedding.ts     # OpenAI embedding (single + batch)
│   │   ├── similarity.ts    # Cosine similarity util
│   │   └── intent-helpers.ts
│   ├── search/
│   │   └── serp.ts          # SerpAPI + 3-tier cache logic
│   ├── scoring/
│   │   ├── score-products.ts  # Deterministic scorer
│   │   └── config.ts          # Weights + lifestyle keywords
│   ├── admin/
│   │   └── queries.ts         # getDbStats, getOpenAIUsage, getSerpUsage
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
| `messages` | Individual messages; `products` JSONB (no embeddings/scoreBreakdown); `prompt_tokens`, `completion_tokens`, `serp_calls` per assistant turn |
| `search_cache` | 3-tier cache: `query_hash`, `query_embedding` (vector), `results` JSONB, `hit_count` |
| `user_product_interactions` | Like/dislike/click events with product embedding snapshot |

All tables have RLS enabled. Policies use `(select auth.uid())` to cache the JWT decode once per query. Cache hit counts are incremented atomically via `increment_cache_hit_count(p_cache_id uuid)` SQL function (fire-and-forget).

---

## Setup

### Requirements

- Node.js 18+
- Supabase project with `pgvector` extension enabled
- OpenAI API key (gpt-5.4-mini + text-embedding-3-small)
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
npm run dev                   # Development server
npm run build -- --turbopack  # Production build
npm run lint
```

---

## Architecture Notes

### Streaming (Vercel AI SDK)

The route handler at `app/api/chat/route.ts` uses `streamText` from the Vercel AI SDK. The client uses `useChat` from `@ai-sdk/react` with a `DefaultChatTransport` that injects `conversationId` and `mode` into every request body and reads the `X-Conversation-Id` response header to wire up a new conversation created server-side.

### Message Persistence & Hydration

Messages are saved to Supabase after each `onFinish` event. `stripInternalFields` removes `title_embedding` and `scoreBreakdown` before the DB write, keeping the stored JSONB lean. On conversation load, the client fetches history and reconstructs `UIMessage` objects — messages with saved products get a synthetic `tool-searchProducts` part injected with `state: 'output-available'` so `MessageBubble` renders product cards identically to a live streaming response.

### Context Window Management

`stripHeavyFieldsFromMessages` strips embedding vectors and score data from prior tool outputs before passing message history to `convertToModelMessages`. This keeps token growth linear at ~3,200 tokens/turn. Typical sessions are 3–8 turns.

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

## License

Private / not licensed for distribution.
