"use client"

import { useMemo, useState } from "react"
import { Copy, Check, ExternalLink, ArrowRight, TrendingDown, TrendingUp, Repeat, ShoppingCart } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TokenFilter } from "./token-filter"
import type { EnhancedTransaction } from "@/lib/types"

interface TokenFlowAnalysisProps {
  transactions: EnhancedTransaction[]
  walletAddress: string
}

function formatAddress(address: string, chars = 4): string {
  if (!address) return ""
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
      className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
      title="Copy"
    >
      {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
    </button>
  )
}

interface TokenDestination {
  address: string
  amount: number
  txCount: number
  transactions: {
    signature: string
    timestamp: number
    amount: number
    type: string
  }[]
}

interface TokenSale {
  signature: string
  timestamp: number
  tokenAmount: number
  tokenMint: string
  solReceived: number
  type: "swap" | "sale" | "transfer"
  destination?: string
}

export function TokenFlowAnalysis({ transactions, walletAddress }: TokenFlowAnalysisProps) {
  const [selectedToken, setSelectedToken] = useState<string | null>(null)

  // Analyze where tokens went
  const tokenDestinations = useMemo(() => {
    const destinations: Record<string, TokenDestination> = {}

    for (const tx of transactions) {
      for (const transfer of tx.tokenTransfers || []) {
        if (selectedToken && transfer.mint !== selectedToken) continue

        if (transfer.fromUserAccount === walletAddress && transfer.toUserAccount) {
          const dest = transfer.toUserAccount
          if (!destinations[dest]) {
            destinations[dest] = {
              address: dest,
              amount: 0,
              txCount: 0,
              transactions: [],
            }
          }
          destinations[dest].amount += transfer.tokenAmount
          destinations[dest].txCount++
          destinations[dest].transactions.push({
            signature: tx.signature,
            timestamp: tx.timestamp,
            amount: transfer.tokenAmount,
            type: tx.type,
          })
        }
      }
    }

    return Object.values(destinations).sort((a, b) => b.amount - a.amount)
  }, [transactions, walletAddress, selectedToken])

  // Analyze token sources
  const tokenSources = useMemo(() => {
    const sources: Record<string, TokenDestination> = {}

    for (const tx of transactions) {
      for (const transfer of tx.tokenTransfers || []) {
        if (selectedToken && transfer.mint !== selectedToken) continue

        if (transfer.toUserAccount === walletAddress && transfer.fromUserAccount) {
          const src = transfer.fromUserAccount
          if (!sources[src]) {
            sources[src] = {
              address: src,
              amount: 0,
              txCount: 0,
              transactions: [],
            }
          }
          sources[src].amount += transfer.tokenAmount
          sources[src].txCount++
          sources[src].transactions.push({
            signature: tx.signature,
            timestamp: tx.timestamp,
            amount: transfer.tokenAmount,
            type: tx.type,
          })
        }
      }
    }

    return Object.values(sources).sort((a, b) => b.amount - a.amount)
  }, [transactions, walletAddress, selectedToken])

  // Detect token sales/swaps
  const tokenSales = useMemo(() => {
    const sales: TokenSale[] = []

    for (const tx of transactions) {
      if (tx.events?.swap) {
        const swap = tx.events.swap
        const tokenInputs = swap.tokenInputs || []
        const nativeOutput = swap.nativeOutput

        for (const input of tokenInputs) {
          if (selectedToken && input.mint !== selectedToken) continue

          const tokenAmount = Number(input.rawTokenAmount.tokenAmount) / Math.pow(10, input.rawTokenAmount.decimals)
          const solReceived = nativeOutput ? Number(nativeOutput.amount) / 1e9 : 0

          sales.push({
            signature: tx.signature,
            timestamp: tx.timestamp,
            tokenAmount,
            tokenMint: input.mint,
            solReceived,
            type: "swap",
          })
        }
      }

      if (tx.type === "SWAP" || tx.source?.includes("SWAP") || tx.source?.includes("DEX")) {
        for (const transfer of tx.tokenTransfers || []) {
          if (selectedToken && transfer.mint !== selectedToken) continue

          if (transfer.fromUserAccount === walletAddress) {
            const solReceived = tx.nativeTransfers?.reduce((sum, nt) => {
              if (nt.toUserAccount === walletAddress) {
                return sum + nt.amount / 1e9
              }
              return sum
            }, 0) || 0

            if (solReceived > 0) {
              sales.push({
                signature: tx.signature,
                timestamp: tx.timestamp,
                tokenAmount: transfer.tokenAmount,
                tokenMint: transfer.mint,
                solReceived,
                type: "swap",
                destination: transfer.toUserAccount,
              })
            }
          }
        }
      }
    }

    const uniqueSales = sales.filter(
      (sale, index, self) => index === self.findIndex((s) => s.signature === sale.signature && s.tokenMint === sale.tokenMint)
    )

    return uniqueSales.sort((a, b) => b.timestamp - a.timestamp)
  }, [transactions, walletAddress, selectedToken])

  // Detect token purchases
  const tokenPurchases = useMemo(() => {
    const purchases: TokenSale[] = []

    for (const tx of transactions) {
      if (tx.events?.swap) {
        const swap = tx.events.swap
        const tokenOutputs = swap.tokenOutputs || []
        const nativeInput = swap.nativeInput

        for (const output of tokenOutputs) {
          if (selectedToken && output.mint !== selectedToken) continue

          const tokenAmount = Number(output.rawTokenAmount.tokenAmount) / Math.pow(10, output.rawTokenAmount.decimals)
          const solSpent = nativeInput ? Number(nativeInput.amount) / 1e9 : 0

          purchases.push({
            signature: tx.signature,
            timestamp: tx.timestamp,
            tokenAmount,
            tokenMint: output.mint,
            solReceived: solSpent,
            type: "swap",
          })
        }
      }

      if (tx.type === "SWAP" || tx.source?.includes("SWAP") || tx.source?.includes("DEX")) {
        for (const transfer of tx.tokenTransfers || []) {
          if (selectedToken && transfer.mint !== selectedToken) continue

          if (transfer.toUserAccount === walletAddress) {
            const solSpent = tx.nativeTransfers?.reduce((sum, nt) => {
              if (nt.fromUserAccount === walletAddress) {
                return sum + nt.amount / 1e9
              }
              return sum
            }, 0) || 0

            if (solSpent > 0) {
              purchases.push({
                signature: tx.signature,
                timestamp: tx.timestamp,
                tokenAmount: transfer.tokenAmount,
                tokenMint: transfer.mint,
                solReceived: solSpent,
                type: "swap",
              })
            }
          }
        }
      }
    }

    const uniquePurchases = purchases.filter(
      (p, index, self) => index === self.findIndex((s) => s.signature === p.signature && s.tokenMint === p.tokenMint)
    )

    return uniquePurchases.sort((a, b) => b.timestamp - a.timestamp)
  }, [transactions, walletAddress, selectedToken])

  // Calculate totals
  const totals = useMemo(() => {
    const totalSold = tokenSales.reduce((sum, s) => sum + s.tokenAmount, 0)
    const totalSolFromSales = tokenSales.reduce((sum, s) => sum + s.solReceived, 0)
    const totalPurchased = tokenPurchases.reduce((sum, p) => sum + p.tokenAmount, 0)
    const totalSolSpent = tokenPurchases.reduce((sum, p) => sum + p.solReceived, 0)
    const netProfit = totalSolFromSales - totalSolSpent

    return { totalSold, totalSolFromSales, totalPurchased, totalSolSpent, netProfit }
  }, [tokenSales, tokenPurchases])

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Token Flow Analysis</CardTitle>
        <CardDescription>Track where tokens went, purchases, sales, and swaps</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Token Filter */}
        <TokenFilter
          transactions={transactions}
          selectedToken={selectedToken}
          onSelectToken={setSelectedToken}
        />

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <ShoppingCart className="h-4 w-4 text-success" />
              <span className="text-xs text-muted-foreground">Purchases</span>
            </div>
            <p className="text-xl font-bold">{tokenPurchases.length}</p>
            <p className="text-xs text-muted-foreground">
              {totals.totalPurchased.toLocaleString()} tokens
            </p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-4 w-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Sales</span>
            </div>
            <p className="text-xl font-bold">{tokenSales.length}</p>
            <p className="text-xs text-muted-foreground">
              {totals.totalSold.toLocaleString()} tokens
            </p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-warning" />
              <span className="text-xs text-muted-foreground">SOL Spent</span>
            </div>
            <p className="text-xl font-bold">{totals.totalSolSpent.toFixed(4)}</p>
            <p className="text-xs text-muted-foreground">SOL on purchases</p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">SOL Received</span>
            </div>
            <p className="text-xl font-bold">{totals.totalSolFromSales.toFixed(4)}</p>
            <p className="text-xs text-muted-foreground">SOL from sales</p>
          </div>

          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Repeat className="h-4 w-4 text-chart-2" />
              <span className="text-xs text-muted-foreground">Net Profit</span>
            </div>
            <p className={`text-xl font-bold ${totals.netProfit >= 0 ? "text-success" : "text-destructive"}`}>
              {totals.netProfit >= 0 ? "+" : ""}{totals.netProfit.toFixed(4)}
            </p>
            <p className="text-xs text-muted-foreground">SOL</p>
          </div>
        </div>

        <Tabs defaultValue="destinations" className="w-full">
          <TabsList className="bg-secondary border-border mb-4">
            <TabsTrigger value="destinations" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Destinations ({tokenDestinations.length})
            </TabsTrigger>
            <TabsTrigger value="sources" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Sources ({tokenSources.length})
            </TabsTrigger>
            <TabsTrigger value="sales" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Sales ({tokenSales.length})
            </TabsTrigger>
            <TabsTrigger value="purchases" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Purchases ({tokenPurchases.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="destinations">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Destination Wallet</TableHead>
                    <TableHead className="text-muted-foreground text-right">Tokens Sent</TableHead>
                    <TableHead className="text-muted-foreground text-right">Transactions</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokenDestinations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        {selectedToken ? "No outgoing transfers for this token" : "Select a token to see destinations"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    tokenDestinations.slice(0, 20).map((dest) => (
                      <TableRow key={dest.address} className="hover:bg-secondary/50 border-border">
                        <TableCell>
                          <div className="flex items-center">
                            <ArrowRight className="h-4 w-4 text-destructive mr-2" />
                            <span className="font-mono text-sm">{formatAddress(dest.address, 8)}</span>
                            <CopyButton text={dest.address} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          {dest.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{dest.txCount}</TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/account/${dest.address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="sources">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Source Wallet</TableHead>
                    <TableHead className="text-muted-foreground text-right">Tokens Received</TableHead>
                    <TableHead className="text-muted-foreground text-right">Transactions</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokenSources.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        {selectedToken ? "No incoming transfers for this token" : "Select a token to see sources"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    tokenSources.slice(0, 20).map((src) => (
                      <TableRow key={src.address} className="hover:bg-secondary/50 border-border">
                        <TableCell>
                          <div className="flex items-center">
                            <ArrowRight className="h-4 w-4 text-success mr-2 rotate-180" />
                            <span className="font-mono text-sm">{formatAddress(src.address, 8)}</span>
                            <CopyButton text={src.address} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-success">
                          {src.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{src.txCount}</TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/account/${src.address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="sales">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Token</TableHead>
                    <TableHead className="text-muted-foreground text-right">Amount Sold</TableHead>
                    <TableHead className="text-muted-foreground text-right">SOL Received</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">TX</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokenSales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No token sales detected
                      </TableCell>
                    </TableRow>
                  ) : (
                    tokenSales.slice(0, 30).map((sale, idx) => (
                      <TableRow key={`${sale.signature}-${idx}`} className="hover:bg-secondary/50 border-border">
                        <TableCell className="text-muted-foreground">
                          {new Date(sale.timestamp * 1000).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm">{formatAddress(sale.tokenMint, 6)}</span>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          {sale.tokenAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-success">
                          +{sale.solReceived.toFixed(4)} SOL
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-chart-2/20 text-chart-2">
                            {sale.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/tx/${sale.signature}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="purchases">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Token</TableHead>
                    <TableHead className="text-muted-foreground text-right">Amount Bought</TableHead>
                    <TableHead className="text-muted-foreground text-right">SOL Spent</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">TX</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokenPurchases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No token purchases detected
                      </TableCell>
                    </TableRow>
                  ) : (
                    tokenPurchases.slice(0, 30).map((purchase, idx) => (
                      <TableRow key={`${purchase.signature}-${idx}`} className="hover:bg-secondary/50 border-border">
                        <TableCell className="text-muted-foreground">
                          {new Date(purchase.timestamp * 1000).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm">{formatAddress(purchase.tokenMint, 6)}</span>
                        </TableCell>
                        <TableCell className="text-right font-medium text-success">
                          +{purchase.tokenAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          -{purchase.solReceived.toFixed(4)} SOL
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-success/20 text-success">
                            {purchase.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/tx/${purchase.signature}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
