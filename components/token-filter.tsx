"use client"

import { useMemo, useState } from "react"
import { Search, Coins, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import type { EnhancedTransaction } from "@/lib/types"

interface TokenFilterProps {
  transactions: EnhancedTransaction[]
  selectedToken: string | null
  onSelectToken: (token: string | null) => void
}

function formatAddress(address: string, chars = 4): string {
  if (!address) return ""
  return `${address.slice(0, chars)}...${address.slice(-chars)}`
}

interface TokenInfo {
  mint: string
  symbol?: string
  name?: string
  totalTransfers: number
  totalSent: number
  totalReceived: number
}

export function TokenFilter({ transactions, selectedToken, onSelectToken }: TokenFilterProps) {
  const [searchQuery, setSearchQuery] = useState("")

  // Extract all unique tokens from transactions
  const tokens = useMemo(() => {
    const tokenMap: Record<string, TokenInfo> = {}

    for (const tx of transactions) {
      for (const transfer of tx.tokenTransfers || []) {
        const mint = transfer.mint
        if (!tokenMap[mint]) {
          tokenMap[mint] = {
            mint,
            symbol: transfer.tokenSymbol,
            name: transfer.tokenName,
            totalTransfers: 0,
            totalSent: 0,
            totalReceived: 0,
          }
        }
        tokenMap[mint].totalTransfers++
        if (transfer.fromUserAccount) {
          tokenMap[mint].totalSent += transfer.tokenAmount
        }
        if (transfer.toUserAccount) {
          tokenMap[mint].totalReceived += transfer.tokenAmount
        }
      }
    }

    return Object.values(tokenMap).sort((a, b) => b.totalTransfers - a.totalTransfers)
  }, [transactions])

  // Filter tokens by search
  const filteredTokens = useMemo(() => {
    if (!searchQuery) return tokens
    const query = searchQuery.toLowerCase()
    return tokens.filter(
      (t) =>
        t.mint.toLowerCase().includes(query) ||
        t.symbol?.toLowerCase().includes(query) ||
        t.name?.toLowerCase().includes(query)
    )
  }, [tokens, searchQuery])

  const selectedTokenInfo = selectedToken ? tokens.find((t) => t.mint === selectedToken) : null

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Coins className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">Filter by Token</span>
        {tokens.length > 0 && (
          <Badge variant="secondary" className="ml-auto">
            {tokens.length} tokens found
          </Badge>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by mint, symbol or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>

        <Select
          value={selectedToken || "all"}
          onValueChange={(value) => onSelectToken(value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full sm:w-[280px] bg-secondary border-border">
            <SelectValue placeholder="Select token" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border max-h-[300px]">
            <SelectItem value="all">All tokens</SelectItem>
            {filteredTokens.map((token) => (
              <SelectItem key={token.mint} value={token.mint}>
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {token.symbol || formatAddress(token.mint, 4)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({token.totalTransfers} txs)
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedToken && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onSelectToken(null)}
            className="shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {selectedTokenInfo && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Selected Token</p>
            <p className="font-mono text-sm font-medium">
              {selectedTokenInfo.symbol || formatAddress(selectedTokenInfo.mint, 8)}
            </p>
          </div>
          <div className="h-8 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Transfers</p>
            <p className="font-medium">{selectedTokenInfo.totalTransfers}</p>
          </div>
          <div className="h-8 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Total Sent</p>
            <p className="font-medium text-destructive">{selectedTokenInfo.totalSent.toLocaleString()}</p>
          </div>
          <div className="h-8 w-px bg-border hidden sm:block" />
          <div>
            <p className="text-xs text-muted-foreground">Total Received</p>
            <p className="font-medium text-success">{selectedTokenInfo.totalReceived.toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  )
}
