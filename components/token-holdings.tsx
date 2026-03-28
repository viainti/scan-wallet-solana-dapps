"use client"

import { ExternalLink, Copy, Check } from "lucide-react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { TokenAccount } from "@/lib/types"

interface TokenHoldingsProps {
  tokenAccounts: TokenAccount[]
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

export function TokenHoldings({ tokenAccounts }: TokenHoldingsProps) {
  // Filter out accounts with 0 balance
  const activeTokens = tokenAccounts.filter(
    (account) => Number(account.account.data.parsed.info.tokenAmount.amount) > 0
  )

  if (activeTokens.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-xl">Token Holdings</CardTitle>
          <CardDescription>SPL tokens in this wallet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No tokens with active balance found</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-xl">Token Holdings</CardTitle>
        <CardDescription>{activeTokens.length} SPL tokens with active balance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Mint</TableHead>
                <TableHead className="text-muted-foreground">Token Account</TableHead>
                <TableHead className="text-muted-foreground text-right">Balance</TableHead>
                <TableHead className="text-muted-foreground text-right">Decimals</TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeTokens.map((token) => {
                const info = token.account.data.parsed.info
                return (
                  <TableRow key={token.pubkey} className="hover:bg-secondary/50 border-border">
                    <TableCell>
                      <div className="flex items-center">
                        <span className="font-mono text-sm">{formatAddress(info.mint, 6)}</span>
                        <CopyButton text={info.mint} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <span className="font-mono text-sm text-muted-foreground">{formatAddress(token.pubkey, 6)}</span>
                        <CopyButton text={token.pubkey} />
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {info.tokenAmount.uiAmount?.toLocaleString("en-US", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: info.tokenAmount.decimals,
                      }) || info.tokenAmount.uiAmountString}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{info.tokenAmount.decimals}</TableCell>
                    <TableCell>
                      <a
                        href={`https://solscan.io/token/${info.mint}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
