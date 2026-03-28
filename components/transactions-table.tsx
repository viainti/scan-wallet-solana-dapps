"use client"

import { useState } from "react"
import { ExternalLink, ChevronDown, ChevronUp, ArrowUpRight, ArrowDownRight, Copy, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { EnhancedTransaction } from "@/lib/types"

interface TransactionsTableProps {
  transactions: EnhancedTransaction[]
  walletAddress: string
  onLoadMore?: () => void
  hasMore?: boolean
  isLoadingMore?: boolean
}

function formatAddress(address: string, chars = 4): string {
  if (!address) return ""
  return `${address.slice(0, chars)}...${address.slice(-chars)}`
}

function formatTimestamp(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString("en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getTransactionTypeColor(type: string): string {
  const colors: Record<string, string> = {
    TRANSFER: "bg-primary/20 text-primary",
    SWAP: "bg-chart-2/20 text-chart-2",
    NFT_SALE: "bg-warning/20 text-warning",
    NFT_BID: "bg-chart-5/20 text-chart-5",
    UNKNOWN: "bg-muted text-muted-foreground",
    TOKEN_MINT: "bg-success/20 text-success",
    COMPRESSED_NFT_MINT: "bg-chart-4/20 text-chart-4",
  }
  return colors[type] || "bg-secondary text-secondary-foreground"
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

function TransactionRow({
  tx,
  walletAddress,
  isExpanded,
  onToggle,
}: {
  tx: EnhancedTransaction
  walletAddress: string
  isExpanded: boolean
  onToggle: () => void
}) {
  const isOutgoing = tx.nativeTransfers?.some((t) => t.fromUserAccount === walletAddress)
  const nativeAmount =
    tx.nativeTransfers?.reduce((sum, t) => {
      if (t.fromUserAccount === walletAddress) return sum - t.amount
      if (t.toUserAccount === walletAddress) return sum + t.amount
      return sum
    }, 0) || 0

  return (
    <>
      <TableRow className="hover:bg-secondary/50 cursor-pointer" onClick={onToggle}>
        <TableCell>
          <div className="flex items-center gap-2">
            {isOutgoing ? (
              <ArrowUpRight className="h-4 w-4 text-destructive" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-success" />
            )}
            <span className="font-mono text-sm">
              {formatAddress(tx.signature, 6)}
              <CopyButton text={tx.signature} />
            </span>
          </div>
        </TableCell>
        <TableCell>
          <Badge className={getTransactionTypeColor(tx.type)}>{tx.type || "UNKNOWN"}</Badge>
        </TableCell>
        <TableCell className="text-muted-foreground">{tx.source || "-"}</TableCell>
        <TableCell className={nativeAmount >= 0 ? "text-success" : "text-destructive"}>
          {nativeAmount !== 0 ? `${(nativeAmount / 1e9).toFixed(6)} SOL` : "-"}
        </TableCell>
        <TableCell className="text-muted-foreground">{(tx.fee / 1e9).toFixed(6)} SOL</TableCell>
        <TableCell className="text-muted-foreground">{formatTimestamp(tx.timestamp)}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <a
              href={`https://solscan.io/tx/${tx.signature}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-primary hover:text-primary/80"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow className="bg-secondary/30">
          <TableCell colSpan={7}>
            <div className="p-4 space-y-4">
              {/* Description */}
              {tx.description && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Description:</span>
                  <p className="text-sm mt-1">{tx.description}</p>
                </div>
              )}

              {/* Native Transfers */}
              {tx.nativeTransfers && tx.nativeTransfers.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">SOL Transfers:</span>
                  <div className="mt-2 space-y-2">
                    {tx.nativeTransfers.map((transfer, i) => (
                      <div key={`native-${i}`} className="flex items-center gap-2 text-sm bg-background/50 p-2 rounded">
                        <span className="font-mono">{formatAddress(transfer.fromUserAccount)}</span>
                        <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                        <span className="font-mono">{formatAddress(transfer.toUserAccount)}</span>
                        <span className="ml-auto font-medium">{(transfer.amount / 1e9).toFixed(6)} SOL</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Token Transfers */}
              {tx.tokenTransfers && tx.tokenTransfers.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Token Transfers:</span>
                  <div className="mt-2 space-y-2">
                    {tx.tokenTransfers.map((transfer, i) => (
                      <div key={`token-${i}`} className="flex items-center gap-2 text-sm bg-background/50 p-2 rounded">
                        <span className="font-mono">{formatAddress(transfer.fromUserAccount)}</span>
                        <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                        <span className="font-mono">{formatAddress(transfer.toUserAccount)}</span>
                        <span className="ml-auto">
                          <span className="font-medium">{transfer.tokenAmount.toLocaleString()}</span>
                          <span className="text-muted-foreground ml-1">({formatAddress(transfer.mint)})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Swap Events */}
              {tx.events?.swap && (
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Swap Details:</span>
                  <div className="mt-2 grid grid-cols-2 gap-4 text-sm bg-background/50 p-3 rounded">
                    {tx.events.swap.nativeInput && (
                      <div>
                        <span className="text-muted-foreground">SOL Input:</span>
                        <span className="ml-2 font-medium">
                          {(Number(tx.events.swap.nativeInput.amount) / 1e9).toFixed(6)} SOL
                        </span>
                      </div>
                    )}
                    {tx.events.swap.nativeOutput && (
                      <div>
                        <span className="text-muted-foreground">SOL Output:</span>
                        <span className="ml-2 font-medium">
                          {(Number(tx.events.swap.nativeOutput.amount) / 1e9).toFixed(6)} SOL
                        </span>
                      </div>
                    )}
                    {tx.events.swap.tokenInputs?.map((input, i) => (
                      <div key={`swap-in-${i}`}>
                        <span className="text-muted-foreground">Token Input:</span>
                        <span className="ml-2 font-medium">
                          {(Number(input.rawTokenAmount.tokenAmount) / Math.pow(10, input.rawTokenAmount.decimals)).toFixed(4)}
                        </span>
                        <span className="text-muted-foreground ml-1">({formatAddress(input.mint)})</span>
                      </div>
                    ))}
                    {tx.events.swap.tokenOutputs?.map((output, i) => (
                      <div key={`swap-out-${i}`}>
                        <span className="text-muted-foreground">Token Output:</span>
                        <span className="ml-2 font-medium">
                          {(Number(output.rawTokenAmount.tokenAmount) / Math.pow(10, output.rawTokenAmount.decimals)).toFixed(4)}
                        </span>
                        <span className="text-muted-foreground ml-1">({formatAddress(output.mint)})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error */}
              {tx.transactionError && (
                <div className="text-destructive text-sm">
                  <span className="font-medium">Error:</span> {tx.transactionError.error}
                </div>
              )}

              {/* Fee Payer */}
              <div className="text-sm">
                <span className="text-muted-foreground">Fee Payer:</span>
                <span className="ml-2 font-mono">{formatAddress(tx.feePayer, 8)}</span>
                <CopyButton text={tx.feePayer} />
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

export function TransactionsTable({
  transactions,
  walletAddress,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: TransactionsTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const toggleRow = (signature: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(signature)) {
      newExpanded.delete(signature)
    } else {
      newExpanded.add(signature)
    }
    setExpandedRows(newExpanded)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-xl">Transaction History</CardTitle>
        <CardDescription>Last {transactions.length} transactions analyzed</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Signature</TableHead>
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Source</TableHead>
                <TableHead className="text-muted-foreground">Amount</TableHead>
                <TableHead className="text-muted-foreground">Fee</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TransactionRow
                  key={tx.signature}
                  tx={tx}
                  walletAddress={walletAddress}
                  isExpanded={expandedRows.has(tx.signature)}
                  onToggle={() => toggleRow(tx.signature)}
                />
              ))}
            </TableBody>
          </Table>
        </div>

        {hasMore && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="border-border hover:bg-secondary bg-transparent"
            >
              {isLoadingMore ? "Loading..." : "Load more transactions"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
