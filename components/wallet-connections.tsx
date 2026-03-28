"use client"

import { useMemo, useState } from "react"
import { Copy, Check, ExternalLink, Network, Users, ArrowRight, ArrowLeftRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { EnhancedTransaction } from "@/lib/types"

interface WalletConnectionsProps {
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

interface WalletConnection {
  address: string
  solSent: number
  solReceived: number
  tokensSent: number
  tokensReceived: number
  totalTxCount: number
  firstInteraction: number
  lastInteraction: number
  interactionTypes: Set<string>
  uniqueTokens: Set<string>
}

export function WalletConnections({ transactions, walletAddress }: WalletConnectionsProps) {
  const [viewMode, setViewMode] = useState<"graph" | "list">("graph")
  const [showCount, setShowCount] = useState(20)

  // Analyze all wallet connections
  const connections = useMemo(() => {
    const connMap: Record<string, WalletConnection> = {}

    for (const tx of transactions) {
      // SOL transfers
      for (const transfer of tx.nativeTransfers || []) {
        let otherWallet: string | null = null
        let isSending = false

        if (transfer.fromUserAccount === walletAddress && transfer.toUserAccount !== walletAddress) {
          otherWallet = transfer.toUserAccount
          isSending = true
        } else if (transfer.toUserAccount === walletAddress && transfer.fromUserAccount !== walletAddress) {
          otherWallet = transfer.fromUserAccount
          isSending = false
        }

        if (otherWallet) {
          if (!connMap[otherWallet]) {
            connMap[otherWallet] = {
              address: otherWallet,
              solSent: 0,
              solReceived: 0,
              tokensSent: 0,
              tokensReceived: 0,
              totalTxCount: 0,
              firstInteraction: tx.timestamp,
              lastInteraction: tx.timestamp,
              interactionTypes: new Set(),
              uniqueTokens: new Set(),
            }
          }

          const conn = connMap[otherWallet]
          if (isSending) {
            conn.solSent += transfer.amount / 1e9
          } else {
            conn.solReceived += transfer.amount / 1e9
          }
          conn.totalTxCount++
          conn.firstInteraction = Math.min(conn.firstInteraction, tx.timestamp)
          conn.lastInteraction = Math.max(conn.lastInteraction, tx.timestamp)
          conn.interactionTypes.add(tx.type || "TRANSFER")
        }
      }

      // Token transfers
      for (const transfer of tx.tokenTransfers || []) {
        let otherWallet: string | null = null
        let isSending = false

        if (transfer.fromUserAccount === walletAddress && transfer.toUserAccount !== walletAddress) {
          otherWallet = transfer.toUserAccount
          isSending = true
        } else if (transfer.toUserAccount === walletAddress && transfer.fromUserAccount !== walletAddress) {
          otherWallet = transfer.fromUserAccount
          isSending = false
        }

        if (otherWallet) {
          if (!connMap[otherWallet]) {
            connMap[otherWallet] = {
              address: otherWallet,
              solSent: 0,
              solReceived: 0,
              tokensSent: 0,
              tokensReceived: 0,
              totalTxCount: 0,
              firstInteraction: tx.timestamp,
              lastInteraction: tx.timestamp,
              interactionTypes: new Set(),
              uniqueTokens: new Set(),
            }
          }

          const conn = connMap[otherWallet]
          if (isSending) {
            conn.tokensSent += transfer.tokenAmount
          } else {
            conn.tokensReceived += transfer.tokenAmount
          }
          conn.totalTxCount++
          conn.firstInteraction = Math.min(conn.firstInteraction, tx.timestamp)
          conn.lastInteraction = Math.max(conn.lastInteraction, tx.timestamp)
          conn.interactionTypes.add(tx.type || "TOKEN_TRANSFER")
          conn.uniqueTokens.add(transfer.mint)
        }
      }
    }

    return Object.values(connMap).sort((a, b) => b.totalTxCount - a.totalTxCount)
  }, [transactions, walletAddress])

  // Calculate connection strength for visualization
  const getConnectionStrength = (conn: WalletConnection) => {
    const maxTx = Math.max(...connections.map((c) => c.totalTxCount))
    return Math.max(0.2, conn.totalTxCount / maxTx)
  }

  // Determine connection direction
  const getConnectionDirection = (conn: WalletConnection) => {
    const totalOut = conn.solSent + conn.tokensSent
    const totalIn = conn.solReceived + conn.tokensReceived
    if (totalOut > totalIn * 2) return "outbound"
    if (totalIn > totalOut * 2) return "inbound"
    return "bidirectional"
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5 text-primary" />
              Connection Network
            </CardTitle>
            <CardDescription>
              Visualize connected wallets and fund flow
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "graph" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("graph")}
              className={viewMode === "outline" ? "bg-transparent" : ""}
            >
              Graph
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={viewMode === "outline" ? "bg-transparent" : ""}
            >
              List
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Connected Wallets</span>
            </div>
            <p className="text-2xl font-bold">{connections.length}</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <ArrowRight className="h-4 w-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Outbound Only</span>
            </div>
            <p className="text-2xl font-bold">
              {connections.filter((c) => getConnectionDirection(c) === "outbound").length}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <ArrowRight className="h-4 w-4 text-success rotate-180" />
              <span className="text-xs text-muted-foreground">Inbound Only</span>
            </div>
            <p className="text-2xl font-bold">
              {connections.filter((c) => getConnectionDirection(c) === "inbound").length}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <ArrowLeftRight className="h-4 w-4 text-chart-2" />
              <span className="text-xs text-muted-foreground">Bidirectional</span>
            </div>
            <p className="text-2xl font-bold">
              {connections.filter((c) => getConnectionDirection(c) === "bidirectional").length}
            </p>
          </div>
        </div>

        {viewMode === "graph" ? (
          /* Visual Graph */
          <div className="relative bg-secondary/30 rounded-xl p-8 min-h-[500px] overflow-hidden">
            {/* Central Wallet */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="bg-primary text-primary-foreground rounded-full w-24 h-24 flex items-center justify-center shadow-lg shadow-primary/30 border-4 border-background">
                <div className="text-center">
                  <span className="text-xs font-medium">Your Wallet</span>
                  <p className="font-mono text-xs mt-1">{formatAddress(walletAddress, 4)}</p>
                </div>
              </div>
            </div>

            {/* Connected Wallets */}
            {connections.slice(0, showCount).map((conn, idx) => {
              const angle = (idx / Math.min(showCount, connections.length)) * 2 * Math.PI - Math.PI / 2
              const radius = 180 + (idx % 3) * 40
              const x = Math.cos(angle) * radius
              const y = Math.sin(angle) * radius
              const strength = getConnectionStrength(conn)
              const direction = getConnectionDirection(conn)

              const directionColor =
                direction === "outbound"
                  ? "border-destructive bg-destructive/10"
                  : direction === "inbound"
                    ? "border-success bg-success/10"
                    : "border-chart-2 bg-chart-2/10"

              const lineColor =
                direction === "outbound"
                  ? "stroke-destructive"
                  : direction === "inbound"
                    ? "stroke-success"
                    : "stroke-chart-2"

              return (
                <div key={conn.address}>
                  {/* Connection Line */}
                  <svg
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    width="500"
                    height="500"
                    style={{ overflow: "visible" }}
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2={x}
                      y2={y}
                      className={lineColor}
                      strokeWidth={Math.max(1, strength * 4)}
                      strokeOpacity={0.4}
                      strokeDasharray={direction === "bidirectional" ? "none" : "5,5"}
                    />
                  </svg>

                  {/* Connected Wallet Node */}
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                    }}
                  >
                    <div
                      className={`rounded-lg p-2 border-2 ${directionColor} shadow-md hover:scale-110 transition-transform cursor-pointer group`}
                      style={{
                        opacity: 0.5 + strength * 0.5,
                      }}
                    >
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-xs">{formatAddress(conn.address, 4)}</span>
                        <a
                          href={`https://solscan.io/account/${conn.address}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {conn.totalTxCount} txs
                      </div>

                      {/* Tooltip on hover */}
                      <div className="absolute left-full top-0 ml-2 bg-card border border-border rounded-lg p-3 shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-20 min-w-[200px]">
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">SOL Sent:</span>
                            <span className="text-destructive font-medium">{conn.solSent.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">SOL Received:</span>
                            <span className="text-success font-medium">{conn.solReceived.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Unique tokens:</span>
                            <span>{conn.uniqueTokens.size}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">First TX:</span>
                            <span>{new Date(conn.firstInteraction * 1000).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Legend */}
            <div className="absolute bottom-4 left-4 bg-card/80 backdrop-blur rounded-lg p-3 border border-border">
              <p className="text-xs font-medium mb-2">Leyenda</p>
              <div className="flex flex-col gap-1 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/50 border border-destructive" />
                  <span>Outbound (sending)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-success/50 border border-success" />
                  <span>Inbound (receiving)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-chart-2/50 border border-chart-2" />
                  <span>Bidirectional</span>
                </div>
              </div>
            </div>

            {/* Show More */}
            {connections.length > showCount && (
              <div className="absolute bottom-4 right-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowCount((prev) => prev + 10)}
                >
                  Show more ({connections.length - showCount} remaining)
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* List View */
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {connections.slice(0, showCount).map((conn) => {
              const direction = getConnectionDirection(conn)
              const directionColor =
                direction === "outbound"
                  ? "border-l-destructive"
                  : direction === "inbound"
                    ? "border-l-success"
                    : "border-l-chart-2"

              return (
                <div
                  key={conn.address}
                  className={`bg-secondary/50 rounded-lg p-4 border-l-4 ${directionColor} hover:bg-secondary/80 transition-colors`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">{formatAddress(conn.address, 8)}</span>
                      <CopyButton text={conn.address} />
                      <a
                        href={`https://solscan.io/account/${conn.address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Badge
                        variant="secondary"
                        className={
                          direction === "outbound"
                            ? "bg-destructive/20 text-destructive"
                            : direction === "inbound"
                              ? "bg-success/20 text-success"
                              : "bg-chart-2/20 text-chart-2"
                        }
                      >
                        {direction === "outbound" ? "Outbound" : direction === "inbound" ? "Inbound" : "Bidirectional"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Sent: </span>
                        <span className="text-destructive font-medium">{conn.solSent.toFixed(4)} SOL</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Received: </span>
                        <span className="text-success font-medium">{conn.solReceived.toFixed(4)} SOL</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">TXs: </span>
                        <span className="font-medium">{conn.totalTxCount}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>First interaction: {new Date(conn.firstInteraction * 1000).toLocaleDateString()}</span>
                    <span>Last interaction: {new Date(conn.lastInteraction * 1000).toLocaleDateString()}</span>
                    <span>Tokens: {conn.uniqueTokens.size}</span>
                  </div>
                </div>
              )
            })}

            {connections.length > showCount && (
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => setShowCount((prev) => prev + 20)}
              >
                Load more ({connections.length - showCount} remaining)
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
