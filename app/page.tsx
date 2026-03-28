"use client"

import React from "react"
import { useState } from "react"
import { Activity, Shield, Zap, Database } from "lucide-react"
import { WalletSearch } from "@/components/wallet-search"
import { WalletDashboard } from "@/components/wallet-dashboard"

export default function HomePage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = (address: string) => {
    setIsSearching(true)
    setTimeout(() => {
      setWalletAddress(address)
      setIsSearching(false)
    }, 500)
  }

  const handleBack = () => {
    setWalletAddress(null)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <img 
                src="https://www.viainti.com/images/design-mode/logo-v.png" 
                alt="Viainti Logo" 
                className="h-10 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold text-foreground">Viainti Audit</h1>
                <p className="text-xs text-muted-foreground">Powered by Viainti</p>
              </div>
            </button>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:block">Mainnet</span>
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!walletAddress ? (
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
                Solana Wallet
                <span className="text-primary"> Audit Tool</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
                Analyze transactions, tokens, and activity of any Solana wallet.
                Perfect for audits, market analysis, and fund tracking.
              </p>
            </div>

            {/* Search */}
            <div className="mb-16">
              <WalletSearch onSearch={handleSearch} isLoading={isSearching} />
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FeatureCard
                icon={<Database className="h-6 w-6" />}
                title="Complete History"
                description="Access transaction history with enriched and parsed data"
              />
              <FeatureCard
                icon={<Activity className="h-6 w-6" />}
                title="Visual Analysis"
                description="Interactive charts of activity, transaction types, and sources"
              />
              <FeatureCard
                icon={<Shield className="h-6 w-6" />}
                title="Detailed Audit"
                description="Track SOL and token transfers between wallets"
              />
              <FeatureCard
                icon={<Zap className="h-6 w-6" />}
                title="Helius API"
                description="Real-time data using the Enhanced Transactions API"
              />
            </div>

            {/* Info */}
            <div className="mt-16 text-center">
              <p className="text-sm text-muted-foreground">
                This tool uses the{" "}
                <a
                  href="https://docs.helius.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Helius API
                </a>{" "}
                to obtain enriched transaction data on Solana.
              </p>
            </div>
          </div>
        ) : (
          <div>
            {/* Back Button */}
            <button
              type="button"
              onClick={handleBack}
              className="mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
            >
              <span>←</span> New Search
            </button>

            {/* Dashboard */}
            <WalletDashboard address={walletAddress} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img 
                src="https://www.viainti.com/images/design-mode/logo-v.png" 
                alt="Viainti Logo" 
                className="h-6 w-auto opacity-70"
              />
              <p className="text-sm text-muted-foreground">
                Powered by <a href="https://www.viainti.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Viainti</a>
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <a
                href="https://www.viainti.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Viainti.com
              </a>
              <a
                href="https://helius.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Helius API
              </a>
              <a
                href="https://solscan.io"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Solscan
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
