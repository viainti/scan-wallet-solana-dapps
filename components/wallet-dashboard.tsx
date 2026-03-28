"use client"

import { useState, useCallback } from "react"
import { RefreshCw, Download, ExternalLink, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWalletBalance, useEnhancedTransactions, useTokenAccounts } from "@/hooks/use-helius"
import { StatsCards } from "./stats-cards"
import { TransactionsTable } from "./transactions-table"
import { TokenHoldings } from "./token-holdings"
import { ActivityChart } from "./activity-chart"
import { TransferAnalysis } from "./transfer-analysis"
import { DateFilter, type DateRange } from "./date-filter"
import { TokenFlowAnalysis } from "./token-flow-analysis"
import { WalletConnections } from "./wallet-connections"
import type { EnhancedTransaction, TokenAccount } from "@/lib/types"

interface WalletDashboardProps {
  address: string
}

function formatAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="ml-2 text-muted-foreground hover:text-foreground transition-colors"
      title="Copy full address"
    >
      {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
    </button>
  )
}

export function WalletDashboard({ address }: WalletDashboardProps) {
  const [allTransactions, setAllTransactions] = useState<EnhancedTransaction[]>([])
  const [lastSignature, setLastSignature] = useState<string | undefined>()
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange>({ from: undefined, to: undefined })

  const { data: balanceData, isLoading: balanceLoading, mutate: refreshBalance } = useWalletBalance(address)
  const { data: txData, isLoading: txLoading, mutate: refreshTx } = useEnhancedTransactions(address, 50)
  const { data: tokenData, isLoading: tokenLoading, mutate: refreshTokens } = useTokenAccounts(address)

  const balance = balanceData?.result?.value ?? null
  const transactions: EnhancedTransaction[] = txData?.result || []
  const tokenAccounts: TokenAccount[] = tokenData?.result?.value || []

  // Combine initial transactions with loaded more
  const displayTransactions = allTransactions.length > 0 ? allTransactions : transactions

  // Update allTransactions when initial data loads
  if (transactions.length > 0 && allTransactions.length === 0) {
    setAllTransactions(transactions)
    if (transactions.length > 0) {
      setLastSignature(transactions[transactions.length - 1].signature)
    }
  }

  const loadMoreTransactions = useCallback(async () => {
    if (!lastSignature || isLoadingMore) return

    setIsLoadingMore(true)
    try {
      const response = await fetch("/api/helius", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "getEnhancedTransactions",
          address,
          limit: 50,
          before: lastSignature,
        }),
      })
      const data = await response.json()
      const newTransactions: EnhancedTransaction[] = data.result || []

      if (newTransactions.length > 0) {
        setAllTransactions((prev) => [...prev, ...newTransactions])
        setLastSignature(newTransactions[newTransactions.length - 1].signature)
      }
    } catch (error) {
      console.error("Error loading more transactions:", error)
    } finally {
      setIsLoadingMore(false)
    }
  }, [address, lastSignature, isLoadingMore])

  const handleRefresh = () => {
    setAllTransactions([])
    setLastSignature(undefined)
    refreshBalance()
    refreshTx()
    refreshTokens()
  }

  const exportToCSV = () => {
    const headers = ["Signature", "Type", "Source", "Fee (SOL)", "Timestamp", "Description"]
    const rows = displayTransactions.map((tx) => [
      tx.signature,
      tx.type,
      tx.source,
      (tx.fee / 1e9).toFixed(6),
      new Date(tx.timestamp * 1000).toISOString(),
      `"${tx.description?.replace(/"/g, '""') || ""}"`,
    ])

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `viainti-audit-${address.slice(0, 8)}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isLoading = balanceLoading || txLoading || tokenLoading

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg text-muted-foreground">Analyzed Wallet</CardTitle>
            <div className="flex items-center mt-2">
              <span className="font-mono text-xl text-foreground">{formatAddress(address, 8)}</span>
              <CopyButton text={address} />
              <a
                href={`https://solscan.io/account/${address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-primary hover:text-primary/80"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DateFilter dateRange={dateRange} onDateRangeChange={setDateRange} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
              className="border-border hover:bg-secondary bg-transparent"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportToCSV}
              disabled={displayTransactions.length === 0}
              className="border-border hover:bg-secondary bg-transparent"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <StatsCards balance={balance} transactions={displayTransactions} walletAddress={address} dateRange={dateRange} />

      {/* Main Content Tabs */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="bg-card border border-border mb-4">
          <TabsTrigger
            value="transactions"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Transactions
          </TabsTrigger>
          <TabsTrigger
            value="analysis"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Analysis
          </TabsTrigger>
          <TabsTrigger
            value="charts"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Charts
          </TabsTrigger>
          <TabsTrigger
            value="tokens"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Tokens
          </TabsTrigger>
          <TabsTrigger
            value="token-flow"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Token Flow
          </TabsTrigger>
          <TabsTrigger
            value="connections"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Connections
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          {txLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Loading transactions...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <TransactionsTable
              transactions={displayTransactions}
              walletAddress={address}
              onLoadMore={loadMoreTransactions}
              hasMore={displayTransactions.length >= 50 && displayTransactions.length % 50 === 0}
              isLoadingMore={isLoadingMore}
            />
          )}
        </TabsContent>

        <TabsContent value="analysis">
          {txLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Analyzing transfers...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <TransferAnalysis transactions={displayTransactions} walletAddress={address} />
          )}
        </TabsContent>

        <TabsContent value="charts">
          {txLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Generating charts...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <ActivityChart transactions={displayTransactions} walletAddress={address} />
          )}
        </TabsContent>

        <TabsContent value="tokens">
          {tokenLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Loading tokens...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <TokenHoldings tokenAccounts={tokenAccounts} />
          )}
        </TabsContent>

        <TabsContent value="token-flow">
          {txLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Analyzing token flow...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <TokenFlowAnalysis transactions={displayTransactions} walletAddress={address} />
          )}
        </TabsContent>

        <TabsContent value="connections">
          {txLoading ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12">
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Analyzing connections...</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <WalletConnections transactions={displayTransactions} walletAddress={address} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
