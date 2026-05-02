export const chainIds = {
  sepolia: 11155111,
  bscTestnet: 97,
  bsc: 56,
  ethereum: 1,
} as const;

export type ChainId =
  | typeof chainIds.sepolia
  | typeof chainIds.bscTestnet
  | typeof chainIds.bsc
  | typeof chainIds.ethereum;

const isTestnet = import.meta.env.VITE_IS_TESTNET === 'true';

export const SUPPORTED_CHAINS: { label: string; value: string }[] = isTestnet
  ? [
      { label: 'BSC Testnet (97)', value: String(chainIds.bscTestnet) },
      { label: 'Sepolia (11155111)', value: String(chainIds.sepolia) },
    ]
  : [
      { label: 'BSC (56)', value: String(chainIds.bsc) },
      { label: 'Ethereum (1)', value: String(chainIds.ethereum) },
    ];

export const DEFAULT_CHAIN_ID = isTestnet
  ? String(chainIds.sepolia)
  : String(chainIds.ethereum);
