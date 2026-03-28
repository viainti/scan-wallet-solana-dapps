const HELIUS_API_KEY = "ed9d8b1c-3153-42c1-b118-51a4ff116e3d"
const HELIUS_RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`
const HELIUS_API_URL = `https://api-mainnet.helius-rpc.com`

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, address, limit = 50, before, type } = body

    if (action === "getSignatures") {
      // Get transaction signatures for an address
      const params: Record<string, unknown>[] = [
        address,
        {
          limit: Math.min(limit, 1000),
          ...(before && { before }),
        },
      ]

      const response = await fetch(HELIUS_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getSignaturesForAddress",
          params,
        }),
      })

      const data = await response.json()
      return Response.json(data)
    }

    if (action === "getEnhancedTransactions") {
      // Get enhanced/parsed transactions using Helius Enhanced API
      const url = new URL(`${HELIUS_API_URL}/v0/addresses/${address}/transactions`)
      url.searchParams.append("api-key", HELIUS_API_KEY)
      if (limit) url.searchParams.append("limit", String(Math.min(limit, 100)))
      if (before) url.searchParams.append("before-signature", before)
      if (type) url.searchParams.append("type", type)

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })

      const data = await response.json()
      return Response.json({ result: data })
    }

    if (action === "getTransaction") {
      // Get a single transaction by signature
      const response = await fetch(HELIUS_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getTransaction",
          params: [
            body.signature,
            {
              encoding: "jsonParsed",
              maxSupportedTransactionVersion: 0,
            },
          ],
        }),
      })

      const data = await response.json()
      return Response.json(data)
    }

    if (action === "getAccountInfo") {
      // Get account info
      const response = await fetch(HELIUS_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getAccountInfo",
          params: [
            address,
            {
              encoding: "jsonParsed",
            },
          ],
        }),
      })

      const data = await response.json()
      return Response.json(data)
    }

    if (action === "getBalance") {
      // Get SOL balance
      const response = await fetch(HELIUS_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getBalance",
          params: [address],
        }),
      })

      const data = await response.json()
      return Response.json(data)
    }

    if (action === "getTokenAccounts") {
      // Get token accounts for an address
      const response = await fetch(HELIUS_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getTokenAccountsByOwner",
          params: [
            address,
            {
              programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
            },
            {
              encoding: "jsonParsed",
            },
          ],
        }),
      })

      const data = await response.json()
      return Response.json(data)
    }

    return Response.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Helius API error:", error)
    return Response.json({ error: "Failed to fetch data from Helius" }, { status: 500 })
  }
}
