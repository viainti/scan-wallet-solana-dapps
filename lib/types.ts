export interface TransactionSignature {
  signature: string
  slot: number
  err: unknown | null
  memo: string | null
  blockTime: number | null
  confirmationStatus: string | null
}

export interface NativeTransfer {
  fromUserAccount: string
  toUserAccount: string
  amount: number
}

export interface TokenTransfer {
  fromUserAccount: string
  toUserAccount: string
  fromTokenAccount: string
  toTokenAccount: string
  tokenAmount: number
  mint: string
  tokenName?: string
  tokenSymbol?: string
}

export interface EnhancedTransaction {
  description: string
  type: string
  source: string
  fee: number
  feePayer: string
  signature: string
  slot: number
  timestamp: number
  nativeTransfers: NativeTransfer[]
  tokenTransfers: TokenTransfer[]
  accountData: {
    account: string
    nativeBalanceChange: number
    tokenBalanceChanges: {
      userAccount: string
      tokenAccount: string
      mint: string
      rawTokenAmount: {
        tokenAmount: string
        decimals: number
      }
    }[]
  }[]
  transactionError: { error: string } | null
  instructions: {
    accounts: string[]
    data: string
    programId: string
    innerInstructions: {
      accounts: string[]
      data: string
      programId: string
    }[]
  }[]
  events?: {
    nft?: unknown
    swap?: {
      nativeInput?: { account: string; amount: string }
      nativeOutput?: { account: string; amount: string }
      tokenInputs?: { userAccount: string; tokenAccount: string; mint: string; rawTokenAmount: { tokenAmount: string; decimals: number } }[]
      tokenOutputs?: { userAccount: string; tokenAccount: string; mint: string; rawTokenAmount: { tokenAmount: string; decimals: number } }[]
      tokenFees?: unknown[]
      nativeFees?: unknown[]
      innerSwaps?: unknown[]
    }
  }
}

export interface TokenAccount {
  pubkey: string
  account: {
    data: {
      parsed: {
        info: {
          mint: string
          owner: string
          tokenAmount: {
            amount: string
            decimals: number
            uiAmount: number
            uiAmountString: string
          }
        }
        type: string
      }
      program: string
      space: number
    }
    executable: boolean
    lamports: number
    owner: string
    rentEpoch: number
  }
}

export interface WalletStats {
  totalTransactions: number
  totalSent: number
  totalReceived: number
  totalTokenTransfers: number
  uniqueTokens: Set<string>
  transactionTypes: Record<string, number>
  sources: Record<string, number>
}
