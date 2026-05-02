export interface AdminAsset {
  id: string;
  minTradeSize: string;
  maxTradeSize: string;
  volumeStep: string;
  marginMultiplier: string;
  trade: number;
  contractSize: string;
  ibCommissionPerLot: string;
  tradingCommissionPerLot: string;
  rebatePerLot: string;
  pipSize: string;
  symbol: string;
  name: string;
  logo: string;
  categoryId: string;
  digit: number;
  spread: string;
  marginCurrency: string;
  profitCurrency: string;
  chartMode: number;
  maxLeverage: number;
  isActive: boolean;
  swapLong: string;
  swapShort: string;
  swapRates: string;
  createdAt: string;
  updatedAt: string;
  slippage: string;
  minSpread: string;
  spreadMultiplier: string;
  tpslSpreadMultiplier: string;
  priceSourceSymbol?: string;
  swapType?: string;
}

export interface AdminAssetsListResponse {
  data: AdminAsset[];
  total: number;
}

export interface UpsertAdminAssetPayload {
  symbol: string;
  priceSourceSymbol?: string;
  name: string;
  categoryId: string;
  logo: string;
  digit: number;
  spread: string;
  marginCurrency: string;
  profitCurrency: string;
  chartMode: number;
  trade: number;
  minTradeSize: string;
  maxTradeSize: string;
  volumeStep: string;
  pipSize: string;
  slippage: string;
  swapType?: string;
  swapLong: string;
  swapShort: string;
  swapRates: string;
  maxLeverage: number;
  marginMultiplier: string;
  contractSize: string;
  tradingCommissionPerLot: string;
  ibCommissionPerLot: string;
  rebatePerLot: string;
  isActive: boolean;
  minSpread: string;
  spreadMultiplier: string;
  tpslSpreadMultiplier: string;
}

export interface AdminAssetsReloadResponse {
  success: boolean;
}
