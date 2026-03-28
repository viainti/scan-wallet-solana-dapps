"use client"

import { useMemo, useState } from "react"
import { Copy, Check, ExternalLink, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { EnhancedTransaction } from "@/lib/types"

interface TransferAnalysisProps {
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

interface AddressStats {
  address: string
  totalSent: number
  totalReceived: number
  txCount: number
}

interface TokenStats {
  mint: string
  totalSent: number
  totalReceived: number
  txCount: number
}

export function TransferAnalysis({ transactions, walletAddress }: TransferAnalysisProps) {
  // Analyze SOL transfers by address
  const addressStats = useMemo(() => {
    const stats: Record<string, AddressStats> = {}

    for (const tx of transactions) {
      for (const transfer of tx.nativeTransfers || []) {
        // Outgoing transfers
        if (transfer.fromUserAccount === walletAddress && transfer.toUserAccount !== walletAddress) {
          const addr = transfer.toUserAccount
          if (!stats[addr]) {
            stats[addr] = { address: addr, totalSent: 0, totalReceived: 0, txCount: 0 }
          }
          stats[addr].totalSent += transfer.amount / 1e9
          stats[addr].txCount++
        }
        // Incoming transfers
        if (transfer.toUserAccount === walletAddress && transfer.fromUserAccount !== walletAddress) {
          const addr = transfer.fromUserAccount
          if (!stats[addr]) {
            stats[addr] = { address: addr, totalSent: 0, totalReceived: 0, txCount: 0 }
          }
          stats[addr].totalReceived += transfer.amount / 1e9
          stats[addr].txCount++
        }
      }
    }

    return Object.values(stats).sort((a, b) => b.totalSent + b.totalReceived - (a.totalSent + a.totalReceived))
  }, [transactions, walletAddress])

  // Analyze token transfers
  const tokenStats = useMemo(() => {
    const stats: Record<string, TokenStats> = {}

    for (const tx of transactions) {
      for (const transfer of tx.tokenTransfers || []) {
        const mint = transfer.mint
        if (!stats[mint]) {
          stats[mint] = { mint, totalSent: 0, totalReceived: 0, txCount: 0 }
        }

        if (transfer.fromUserAccount === walletAddress) {
          stats[mint].totalSent += transfer.tokenAmount
        }
        if (transfer.toUserAccount === walletAddress) {
          stats[mint].totalReceived += transfer.tokenAmount
        }
        stats[mint].txCount++
      }
    }

    return Object.values(stats).sort((a, b) => b.txCount - a.txCount)
  }, [transactions, walletAddress])

  // Top senders to this wallet
  const topSenders = useMemo(() => {
    return addressStats.filter((a) => a.totalReceived > 0).sort((a, b) => b.totalReceived - a.totalReceived).slice(0, 10)
  }, [addressStats])

  // Top recipients from this wallet
  const topRecipients = useMemo(() => {
    return addressStats.filter((a) => a.totalSent > 0).sort((a, b) => b.totalSent - a.totalSent).slice(0, 10)
  }, [addressStats])

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Transfer Analysis</CardTitle>
        <CardDescription>Detailed audit of SOL and tokens sent/received</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="recipients" className="w-full">
          <TabsList className="bg-secondary border-border mb-4">
            <TabsTrigger value="recipients" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              SOL Recipients
            </TabsTrigger>
            <TabsTrigger value="senders" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              SOL Senders
            </TabsTrigger>
            <TabsTrigger value="tokens" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Tokens
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recipients">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Destination Address</TableHead>
                    <TableHead className="text-muted-foreground text-right">Total Sent</TableHead>
                    <TableHead className="text-muted-foreground text-right">Transactions</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topRecipients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No outgoing transfers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    topRecipients.map((recipient) => (
                      <TableRow key={recipient.address} className="hover:bg-secondary/50 border-border">
                        <TableCell>
                          <div className="flex items-center">
                            <ArrowUpRight className="h-4 w-4 text-destructive mr-2" />
                            <span className="font-mono text-sm">{formatAddress(recipient.address, 8)}</span>
                            <CopyButton text={recipient.address} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          {recipient.totalSent.toFixed(4)} SOL
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{recipient.txCount}</TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/account/${recipient.address}`}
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

          <TabsContent value="senders">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Source Address</TableHead>
                    <TableHead className="text-muted-foreground text-right">Total Received</TableHead>
                    <TableHead className="text-muted-foreground text-right">Transactions</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSenders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No incoming transfers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    topSenders.map((sender) => (
                      <TableRow key={sender.address} className="hover:bg-secondary/50 border-border">
                        <TableCell>
                          <div className="flex items-center">
                            <ArrowDownRight className="h-4 w-4 text-success mr-2" />
                            <span className="font-mono text-sm">{formatAddress(sender.address, 8)}</span>
                            <CopyButton text={sender.address} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-success">
                          {sender.totalReceived.toFixed(4)} SOL
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{sender.txCount}</TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/account/${sender.address}`}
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

          <TabsContent value="tokens">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Token Mint</TableHead>
                    <TableHead className="text-muted-foreground text-right">Total Sent</TableHead>
                    <TableHead className="text-muted-foreground text-right">Total Received</TableHead>
                    <TableHead className="text-muted-foreground text-right">Transactions</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokenStats.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No token transfers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    tokenStats.slice(0, 15).map((token) => (
                      <TableRow key={token.mint} className="hover:bg-secondary/50 border-border">
                        <TableCell>
                          <div className="flex items-center">
                            <span className="font-mono text-sm">{formatAddress(token.mint, 8)}</span>
                            <CopyButton text={token.mint} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          {token.totalSent.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-success">
                          {token.totalReceived.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{token.txCount}</TableCell>
                        <TableCell>
                          <a
                            href={`https://solscan.io/token/${token.mint}`}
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
