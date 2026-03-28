import useSWR from "swr"

interface HeliusRequestBody {
  action: string
  address?: string
  signature?: string
  limit?: number
  before?: string
  type?: string
}

async function heliusFetcher([_, body]: [string, HeliusRequestBody]) {
  const response = await fetch("/api/helius", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    throw new Error("Failed to fetch from Helius")
  }
  return response.json()
}

export function useWalletBalance(address: string | null) {
  return useSWR(address ? ["helius-balance", { action: "getBalance", address }] : null, heliusFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  })
}

export function useWalletSignatures(address: string | null, limit = 50, before?: string) {
  return useSWR(
    address ? ["helius-signatures", { action: "getSignatures", address, limit, before }] : null,
    heliusFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  )
}

export function useEnhancedTransactions(address: string | null, limit = 50, before?: string, type?: string) {
  return useSWR(
    address ? ["helius-enhanced", { action: "getEnhancedTransactions", address, limit, before, type }] : null,
    heliusFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  )
}

export function useTokenAccounts(address: string | null) {
  return useSWR(address ? ["helius-tokens", { action: "getTokenAccounts", address }] : null, heliusFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  })
}

export function useTransaction(signature: string | null) {
  return useSWR(
    signature ? ["helius-transaction", { action: "getTransaction", signature }] : null,
    heliusFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  )
}
