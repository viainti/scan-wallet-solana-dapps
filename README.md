# 🔍 Viainti — Wallet Transaction Audit

> A powerful Solana wallet analytics dashboard that lets you audit, visualize, and investigate on-chain activity in real time.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/ryoshi/v0-wallet-transaction-audit)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/o4RMPHoFG6h)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

---

## 📖 Overview

**Viainti** is a full-stack web application built with **Next.js 16**, **TypeScript**, and **Tailwind CSS** that provides deep on-chain analytics for any Solana wallet address. It leverages the **Helius API** to fetch transaction history, token holdings, and wallet relationships, then presents all this data through rich, interactive visualizations.

Whether you are performing due diligence on a wallet, tracking your own DeFi activities, or investigating suspicious on-chain behavior, Viainti gives you everything you need in one clean dashboard.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔎 **Wallet Search** | Look up any Solana wallet address instantly |
| 📊 **Stats Cards** | High-level summary of transactions, volume, tokens, and activity |
| 📈 **Activity Chart** | Timeline visualization of transaction frequency and volume |
| 💰 **Token Holdings** | Current SPL token balances with USD values |
| 🔄 **Transactions Table** | Paginated, filterable list of all on-chain transactions |
| 🌊 **Token Flow Analysis** | Track inflows and outflows of each token over time |
| 🔗 **Wallet Connections** | Graph of wallets that have interacted with the target address |
| 🔀 **Transfer Analysis** | Breakdown of sends, receives, and swaps |
| 📅 **Date Filter** | Narrow down analysis to any custom date range |
| 🪙 **Token Filter** | Focus on specific SPL tokens |
| 🌙 **Dark / Light Mode** | Full theme support via `next-themes` |

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Data Fetching**: [SWR](https://swr.vercel.app/)
- **Blockchain Data**: [Helius API](https://helius.dev/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Package Manager**: [Bun](https://bun.sh/)
- **Deployment**: [Vercel](https://vercel.com/)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/) or [Bun](https://bun.sh/) (recommended)
- A free **Helius API key** — get one at [helius.dev](https://helius.dev/)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/v0-wallet-transaction-audit.git
cd v0-wallet-transaction-audit
```

### 2. Install dependencies

Using **Bun** (recommended):

```bash
bun install
```

Or using **npm**:

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file at the root of the project:

```env
HELIUS_API_KEY=your_helius_api_key_here
```

> You can obtain a free API key by signing up at [https://helius.dev](https://helius.dev).

### 4. Run the development server

```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

### 5. Build for production

```bash
bun run build
bun start
# or
npm run build
npm start
```

---

## 📁 Project Structure

```
v0-wallet-transaction-audit/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout with theme provider
│   ├── page.tsx             # Main page entry point
│   └── api/
│       └── helius/
│           └── route.ts     # API route — proxies Helius requests
├── components/
│   ├── wallet-dashboard.tsx # Main dashboard container
│   ├── wallet-search.tsx    # Wallet address search bar
│   ├── stats-cards.tsx      # Summary statistics
│   ├── activity-chart.tsx   # Transaction timeline chart
│   ├── token-holdings.tsx   # SPL token balances
│   ├── transactions-table.tsx # Transaction list
│   ├── token-flow-analysis.tsx # Token inflow/outflow
│   ├── wallet-connections.tsx  # Related wallets graph
│   ├── transfer-analysis.tsx   # Transfer breakdown
│   ├── date-filter.tsx      # Date range picker
│   ├── token-filter.tsx     # Token selector
│   └── ui/                  # shadcn/ui base components
├── hooks/
│   └── use-helius.ts        # SWR hook for Helius data
├── lib/
│   ├── types.ts             # TypeScript type definitions
│   └── utils.ts             # Utility helpers
└── public/                  # Static assets
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `HELIUS_API_KEY` | ✅ Yes | Your Helius API key for Solana RPC & transaction data |

---

## 🌐 Deployment

This project is ready to deploy on **Vercel** with zero configuration.

1. Push your repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add the `HELIUS_API_KEY` environment variable in the Vercel dashboard.
4. Click **Deploy**.

Live deployment: **[https://vercel.com/ryoshi/v0-wallet-transaction-audit](https://vercel.com/ryoshi/v0-wallet-transaction-audit)**

---

## 💡 Benefits

- **No wallet connection required** — audit any public Solana address without connecting your own wallet.
- **Real-time data** — powered by Helius Enhanced Transactions API for accurate, enriched on-chain data.
- **Privacy-first** — your API key stays on the server side via Next.js API routes; it is never exposed to the client.
- **Fast & lightweight** — SWR caching ensures minimal redundant API calls and a snappy user experience.
- **Fully responsive** — works seamlessly on desktop, tablet, and mobile.
- **Dark mode support** — comfortable viewing in any lighting condition.
- **Extensible architecture** — clean component structure makes it easy to add new analytics modules.

---

## 📜 License

This project is private. All rights reserved.

---

<p align="center">Built with ❤️ by <strong>Viainti</strong></p>
