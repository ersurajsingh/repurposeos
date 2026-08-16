# RepurposeOS

> One piece of content. An entire social campaign.

## Problem

Creating platform-native social content from long-form articles is time-consuming and requires a different mental model for each platform. Most teams either skip repurposing entirely or produce mediocre copy-pastes that don't fit the platform.

## Solution

RepurposeOS is an AI agent pipeline that takes a long-form article (URL or pasted text) and automatically produces a coordinated, platform-native campaign for LinkedIn, X/Twitter, Email, and Instagram — with quality scoring and automatic optimization.

## Features

- **9-agent pipeline** — Analyst → Strategist → Router → 4 Platform Agents → Critic → Optimizer
- **Real concurrent execution** — platform agents run in parallel
- **Platform Opportunity Scores** — AI-ranked fit scores (0–100) per platform with reasoning
- **Quality Critic** — scores each asset across 8 dimensions
- **Auto-optimizer** — revises weak content based on critic feedback
- **Live agent activity stream** — watch real agents execute via Server-Sent Events
- **URL content extraction** — server-side article parsing using Readability
- **Campaign Export** — downloadable ZIP with all content + structured JSON
- **Demo content** — one-click realistic sample article, no external dependency

## Architecture

```mermaid
graph TD
    A[User Input] --> B[Content Ingestion]
    B --> C[Content Analyst Agent]
    C --> D[Campaign Strategist Agent]
    D --> E[Platform Router Agent]
    E --> F[LinkedIn Agent]
    E --> G[X Agent]
    E --> H[Email Agent]
    E --> I[Instagram Agent]
    F & G & H & I --> J[Critic Agent]
    J --> K[Optimizer Agent]
    K --> L[Campaign Result]
    L --> M[ZIP Export]
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| AI | OpenAI API (configurable model) |
| Agents | Modular function pipeline (LangGraph-compatible design) |
| Validation | Zod v4 |
| Content Parsing | @mozilla/readability + jsdom |
| Export | JSZip |
| Streaming | Server-Sent Events |

## Setup

```bash
git clone <repo>
cd repurposeos
npm install
cp .env.example .env.local
# Edit .env.local and add your OPENAI_API_KEY
npm run dev
```

Visit `http://localhost:3000`

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | ✅ | — | Your OpenAI API key |
| `OPENAI_MODEL` | ❌ | `gpt-4o-mini` | Model to use (e.g. `gpt-4o`, `gpt-4.1`) |

## Demo Flow

1. Open `http://localhost:3000`
2. Click **"✦ Try Demo Content"** to load a realistic AI/developer technology article
3. Click **"⚡ Build Campaign"**
4. Watch the **Agent Activity** panel update in real time as each agent runs
5. Review the **Platform Opportunity Scores** with AI reasoning
6. Browse each platform tab: **LinkedIn / X Thread / Email / Instagram**
7. Check the **Quality Score** panel showing critic scores and optimizer improvements
8. Click **"Show Original"** on any tab to compare pre/post optimization
9. Click **"Critic Feedback"** to see per-platform scores and recommendations
10. Click **"⬇ Export Campaign"** to download the ZIP

## Project Structure

```
app/
  page.tsx                  # Main client page
  api/campaign/route.ts     # SSE streaming campaign API
  api/parse-url/route.ts    # Server-side URL content extraction
components/
  ContentInput.tsx          # Input form with URL/paste/demo modes
  AgentActivity.tsx         # Real-time agent status panel
  CampaignHeader.tsx        # Campaign summary + export
  PlatformScores.tsx        # Platform opportunity score cards
  PlatformTabs.tsx          # Tabbed platform content viewer
  ContentCard.tsx           # Per-platform content with copy/critique
  QualityScore.tsx          # Quality scores and optimizer summary
  ExportButton.tsx          # ZIP download button
lib/
  agents/                   # Individual agent functions
    analyst.ts
    strategist.ts
    linkedin.ts
    x.ts
    email.ts
    instagram.ts
    critic.ts
    optimizer.ts
  graph/campaign-graph.ts   # Main orchestration pipeline
  llm/client.ts             # OpenAI client + Zod-validated calls
  schemas/campaign.ts       # Shared typed state (Zod schemas)
  content/parser.ts         # Readability URL extraction
  export/campaign-export.ts # JSZip campaign builder
  demo/sample-article.ts    # Built-in demo article
```

## Limitations

- No real social media publishing (content is generated for manual copy/paste)
- Content quality depends on the OpenAI model used — `gpt-4o` produces better results than `gpt-4o-mini`
- URL extraction may fail for paywalled or JS-heavy sites — use paste fallback
- No persistent storage — campaigns exist only in browser session

## Future Improvements

- Direct social publishing via platform APIs
- Campaign history with local storage or a lightweight DB
- Multi-language support
- Custom brand guidelines input
- A/B variant generation per platform
- Scheduled publishing queue
