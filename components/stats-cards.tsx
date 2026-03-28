"use client"

import { Wallet, ArrowUpRight, ArrowDownRight, Coins, Activity, Hash, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import type { EnhancedTransaction } from "@/lib/types"
import type { DateRange } from "./date-filter"

interface StatsCardsProps {
  balance: number | null
  transactions: EnhancedTransaction[]
  walletAddress: string
  dateRange?: DateRange
}

export function StatsCards({ balance, transactions, walletAddress, dateRange }: StatsCardsProps) {
  // Filter transactions by date range if specified
  const filteredTransactions = transactions.filter((tx) => {
    if (!dateRange?.from && !dateRange?.to) return true
    
    const txDate = new Date(tx.timestamp * 1000)
    
    if (dateRange.from && txDate < dateRange.from) return false
    if (dateRange.to && txDate > dateRange.to) return false
    
    return true
  })

  // Calculate stats from filtered transactions
  const stats = filteredTransactions.reduce(
    (acc, tx) => {
      // Count SOL sent/received
      for (const transfer of tx.nativeTransfers || []) {
        if (transfer.fromUserAccount === walletAddress) {
          acc.totalSent += transfer.amount / 1e9
        }
        if (transfer.toUserAccount === walletAddress) {
          acc.totalReceived += transfer.amount / 1e9
        }
      }

      // Count token transfers
      acc.tokenTransfers += (tx.tokenTransfers || []).length

      // Track unique tokens
      for (const tokenTx of tx.tokenTransfers || []) {
        acc.uniqueTokens.add(tokenTx.mint)
      }

      // Track transaction types
      if (tx.type) {
        acc.types[tx.type] = (acc.types[tx.type] || 0) + 1
      }

      // Track sources
      if (tx.source) {
        acc.sources[tx.source] = (acc.sources[tx.source] || 0) + 1
      }

      return acc
    },
    {
      totalSent: 0,
      totalReceived: 0,
      tokenTransfers: 0,
      uniqueTokens: new Set<string>(),
      types: {} as Record<string, number>,
      sources: {} as Record<string, number>,
    }
  )

  // Generate description based on date range
  const getDateDescription = () => {
    if (!dateRange?.from && !dateRange?.to) {
      return "All transactions"
    }
    if (dateRange.from && dateRange.to) {
      const fromStr = format(dateRange.from, "MMM dd")
      const toStr = format(dateRange.to, "MMM dd")
      if (fromStr === toStr) {
        return `On ${fromStr}`
      }
      return `${fromStr} - ${toStr}`
    }
    if (dateRange.from) {
      return `Since ${format(dateRange.from, "MMM dd")}`
    }
    return "All transactions"
  }

  const dateDescription = getDateDescription()
  const hasDateFilter = dateRange?.from || dateRange?.to

  const cards = [
    {
      title: "SOL Balance",
      value: balance !== null ? `${(balance / 1e9).toFixed(4)} SOL` : "Loading...",
      icon: Wallet,
      description: "Current balance",
      color: "text-primary",
    },
    {
      title: "Total Sent",
      value: `${stats.totalSent.toFixed(4)} SOL`,
      icon: hasDateFilter ? Calendar : ArrowUpRight,
      description: dateDescription,
      color: "text-destructive",
    },
    {
      title: "Total Received",
      value: `${stats.totalReceived.toFixed(4)} SOL`,
      icon: hasDateFilter ? Calendar : ArrowDownRight,
      description: dateDescription,
      color: "text-success",
    },
    {
      title: "Transactions",
      value: filteredTransactions.length.toString(),
      icon: Activity,
      description: hasDateFilter ? `${dateDescription} (${transactions.length} total)` : `${transactions.length} analyzed`,
      color: "text-chart-2",
    },
    {
      title: "Token Transfers",
      value: stats.tokenTransfers.toString(),
      icon: Coins,
      description: `${stats.uniqueTokens.size} unique tokens`,
      color: "text-warning",
    },
    {
      title: "TX Types",
      value: Object.keys(stats.types).length.toString(),
      icon: Hash,
      description: "Different types",
      color: "text-chart-5",
    },
  ]

  return (
    <div className="space-y-4">
      {hasDateFilter && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 flex items-center gap-3">
          <Calendar className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Date filter active: <span className="text-primary">{dateDescription}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-xl font-bold ${card.color}`}>{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
