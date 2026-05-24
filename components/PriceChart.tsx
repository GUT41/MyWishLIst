import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Polyline,
  Line,
  Circle,
  Text as SvgText,
} from 'react-native-svg';
import { PriceSnapshot } from '../types';
import { COLORS } from '../constants';
import { computeStats } from '../lib/zScore';
import { formatUSD } from '../lib/format';

interface PriceChartProps {
  snapshots: PriceSnapshot[];
  width: number;
  height: number;
  showMeanLine?: boolean;
}

const PADDING = { left: 48, right: 12, top: 16, bottom: 28 };

export default function PriceChart({
  snapshots,
  width,
  height,
  showMeanLine = true,
}: PriceChartProps) {
  if (snapshots.length < 2) {
    return (
      <View style={[styles.empty, { width, height }]}>
        <Text style={styles.emptyText}>Not enough price history</Text>
      </View>
    );
  }

  const drawW = width - PADDING.left - PADDING.right;
  const drawH = height - PADDING.top - PADDING.bottom;

  const prices = snapshots.map((s) => s.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const span = maxPrice - minPrice || 1;
  const { mean } = computeStats(snapshots);

  const toY = (price: number) =>
    PADDING.top + drawH - ((price - minPrice) / span) * drawH;

  const toX = (index: number) =>
    PADDING.left + (index / (snapshots.length - 1)) * drawW;

  const points = snapshots
    .map((s, i) => `${toX(i)},${toY(s.price)}`)
    .join(' ');

  const firstPrice = snapshots[0].price;
  const lastPrice = snapshots[snapshots.length - 1].price;
  const lineColor = lastPrice < firstPrice ? COLORS.drop : COLORS.stable;
  const meanY = toY(mean);

  const yLabels = [
    { label: formatUSD(maxPrice), y: toY(maxPrice) },
    { label: formatUSD(mean), y: meanY },
    { label: formatUSD(minPrice), y: toY(minPrice) },
  ];

  const xIndices = [0, Math.floor((snapshots.length - 1) / 2), snapshots.length - 1];

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <View style={[styles.wrap, { width }]}>
      <Svg width={width} height={height}>
        {yLabels.map((item, i) => (
          <SvgText
            key={`y-${i}`}
            x={PADDING.left - 6}
            y={item.y + 4}
            fontSize="10"
            fill={COLORS.textSecondary}
            textAnchor="end"
          >
            {item.label}
          </SvgText>
        ))}

        {showMeanLine && (
          <Line
            x1={PADDING.left}
            y1={meanY}
            x2={PADDING.left + drawW}
            y2={meanY}
            stroke={COLORS.textSecondary}
            strokeWidth="1"
            strokeDasharray="6,4"
            opacity={0.7}
          />
        )}

        <Polyline
          points={points}
          fill="none"
          stroke={lineColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <Circle
          cx={toX(snapshots.length - 1)}
          cy={toY(lastPrice)}
          r={5}
          fill={COLORS.accent}
          stroke={COLORS.background}
          strokeWidth="2"
        />

        {xIndices.map((idx) => (
          <SvgText
            key={`x-${idx}`}
            x={toX(idx)}
            y={height - 6}
            fontSize="10"
            fill={COLORS.textSecondary}
            textAnchor="middle"
          >
            {formatDate(snapshots[idx].timestamp)}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  empty: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
});
