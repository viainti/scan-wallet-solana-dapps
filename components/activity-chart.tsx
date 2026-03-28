"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts"
import type { EnhancedTransaction } from "@/lib/types"

interface ActivityChartProps {
  transactions: EnhancedTransaction[]
  walletAddress: string
}

const CHART_COLORS = [
  "oklch(0.75 0.18 180)",
  "oklch(0.7 0.15 280)",
  "oklch(0.65 0.2 25)",
  "oklch(0.8 0.15 85)",
  "oklch(0.7 0.2 145)",
]

export function ActivityChart({ transactions, walletAddress }: ActivityChartProps) {
  // Group transactions by date for timeline
  const timelineData = useMemo(() => {
    const grouped: Record<string, { date: string; sent: number; received: number; count: number }> = {}

    for (const tx of transactions) {
      const date = new Date(tx.timestamp * 1000).toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
      })

      if (!grouped[date]) {
        grouped[date] = { date, sent: 0, received: 0, count: 0 }
      }

      grouped[date].count++

      for (const transfer of tx.nativeTransfers || []) {
        if (transfer.fromUserAccount === walletAddress) {
          grouped[date].sent += transfer.amount / 1e9
        }
        if (transfer.toUserAccount === walletAddress) {
          grouped[date].received += transfer.amount / 1e9
        }
      }
    }

    return Object.values(grouped).reverse()
  }, [transactions, walletAddress])

  // Transaction types distribution
  const typeDistribution = useMemo(() => {
    const types: Record<string, number> = {}
    for (const tx of transactions) {
      const type = tx.type || "UNKNOWN"
      types[type] = (types[type] || 0) + 1
    }
    return Object.entries(types)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }))
  }, [transactions])

  // Source distribution
  const sourceDistribution = useMemo(() => {
    const sources: Record<string, number> = {}
    for (const tx of transactions) {
      const source = tx.source || "UNKNOWN"
      sources[source] = (sources[source] || 0) + 1
    }
    return Object.entries(sources)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }))
  }, [transactions])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Timeline Chart */}
      <Card className="bg-card border-border lg:col-span-2">
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
          <CardDescription>SOL sent and received by day</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorReceived" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.7 0.2 145)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.7 0.2 145)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.65 0.2 25)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.65 0.2 25)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                <XAxis dataKey="date" stroke="oklch(0.65 0 0)" fontSize={12} />
                <YAxis stroke="oklch(0.65 0 0)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.16 0.01 260)",
                    border: "1px solid oklch(0.28 0.01 260)",
                    borderRadius: "8px",
                    color: "oklch(0.95 0 0)",
                  }}
                  formatter={(value: number) => [`${value.toFixed(4)} SOL`]}
                />
                <Area
                  type="monotone"
                  dataKey="received"
                  stroke="oklch(0.7 0.2 145)"
                  fillOpacity={1}
                  fill="url(#colorReceived)"
                  name="Received"
                />
                <Area
                  type="monotone"
                  dataKey="sent"
                  stroke="oklch(0.65 0.2 25)"
                  fillOpacity={1}
                  fill="url(#colorSent)"
                  name="Sent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Types */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Transaction Types</CardTitle>
          <CardDescription>Distribution by type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                <XAxis type="number" stroke="oklch(0.65 0 0)" fontSize={12} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="oklch(0.65 0 0)"
                  fontSize={10}
                  width={100}
                  tickFormatter={(value) => (value.length > 12 ? `${value.slice(0, 12)}...` : value)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.16 0.01 260)",
                    border: "1px solid oklch(0.28 0.01 260)",
                    borderRadius: "8px",
                    color: "oklch(0.95 0 0)",
                  }}
                />
                <Bar dataKey="value" name="Count" radius={[0, 4, 4, 0]}>
                  {typeDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Sources */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Sources</CardTitle>
          <CardDescription>Protocols and programs used</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name.length > 8 ? `${name.slice(0, 8)}...` : name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {sourceDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.16 0.01 260)",
                    border: "1px solid oklch(0.28 0.01 260)",
                    borderRadius: "8px",
                    color: "oklch(0.95 0 0)",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", color: "oklch(0.65 0 0)" }}
                  formatter={(value) => <span style={{ color: "oklch(0.95 0 0)" }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
