"use client"

import React from "react"
import { useState } from "react"
import { Search, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface WalletSearchProps {
  onSearch: (address: string) => void
  isLoading?: boolean
}

export function WalletSearch({ onSearch, isLoading }: WalletSearchProps) {
  const [address, setAddress] = useState("")
  const [error, setError] = useState("")

  const validateSolanaAddress = (addr: string): boolean => {
    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
    return base58Regex.test(addr)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const trimmedAddress = address.trim()
    if (!trimmedAddress) {
      setError("Please enter a wallet address")
      return
    }

    if (!validateSolanaAddress(trimmedAddress)) {
      setError("Invalid Solana wallet address")
      return
    }

    onSearch(trimmedAddress)
  }

  const exampleWallets = [
    { name: "Example 1", address: "GKvqsuNcnwWqPzzuhLmGi4rzzh55FhJtGizkhHaEJqiV" },
    { name: "Example 2", address: "3Kh9s8gvLz2rG3Y7p6Q1W8gB5nPm4yD2" },
  ]

  return (
    <div className="w-full space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Enter Solana wallet address..."
            value={address}
            onChange={(e) => {
              setAddress(e.target.value)
              setError("")
            }}
            className="pl-10 bg-secondary border-border h-12 text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <Button type="submit" disabled={isLoading} className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            "Analyze Wallet"
          )}
        </Button>
      </form>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-muted-foreground">Example wallets:</span>
        {exampleWallets.map((wallet) => (
          <button
            key={wallet.address}
            type="button"
            onClick={() => {
              setAddress(wallet.address)
              setError("")
            }}
            className="text-sm text-primary hover:underline"
          >
            {wallet.name}
          </button>
        ))}
      </div>
    </div>
  )
}
