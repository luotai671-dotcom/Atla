export interface RegionalTelemetry {
  region: string;
  code: string;
  flagshipLatencyMs: number;
  budgetLatencyMs: number;
  peakSpeedMbps: number;
  packetLoss: string;
  stabilityScore: number;
  color: string;
}

export const SPEEDLAB_METRICS: RegionalTelemetry[] = [
  {
    region: '中国香港 · HK',
    code: 'HKG',
    flagshipLatencyMs: 29,
    budgetLatencyMs: 44,
    peakSpeedMbps: 780,
    packetLoss: '0.18%',
    stabilityScore: 98,
    color: '#C98A1C',
  },
  {
    region: '日本东京 · JP',
    code: 'NRT',
    flagshipLatencyMs: 48,
    budgetLatencyMs: 67,
    peakSpeedMbps: 690,
    packetLoss: '0.24%',
    stabilityScore: 96,
    color: '#159B83',
  },
  {
    region: '新加坡 · SG',
    code: 'SIN',
    flagshipLatencyMs: 56,
    budgetLatencyMs: 79,
    peakSpeedMbps: 640,
    packetLoss: '0.29%',
    stabilityScore: 95,
    color: '#8068D9',
  },
  {
    region: '中国台湾 · TW',
    code: 'TPE',
    flagshipLatencyMs: 39,
    budgetLatencyMs: 58,
    peakSpeedMbps: 610,
    packetLoss: '0.21%',
    stabilityScore: 96,
    color: '#F28C45',
  },
  {
    region: '美国西海岸 · US',
    code: 'LAX',
    flagshipLatencyMs: 146,
    budgetLatencyMs: 178,
    peakSpeedMbps: 430,
    packetLoss: '0.45%',
    stabilityScore: 92,
    color: '#685483',
  },
  {
    region: '欧洲法兰克福 · EU',
    code: 'FRA',
    flagshipLatencyMs: 172,
    budgetLatencyMs: 215,
    peakSpeedMbps: 380,
    packetLoss: '0.52%',
    stabilityScore: 90,
    color: '#EF6B65',
  },
];

export const SPEEDLAB_PROBES = [
  { label: '上海电信 1000M 探针', status: '在线监测中', window: '每 15 分钟采样' },
  { label: '广州联通 500M 探针', status: '在线监测中', window: '晚高峰重点加密采样' },
  { label: '北京移动 500M 探针', status: '在线监测中', window: '跨网 BGP 抖动追踪' },
];
