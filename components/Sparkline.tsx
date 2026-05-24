import Svg, { Polyline } from 'react-native-svg';
import { PriceSnapshot } from '../types';
import { COLORS } from '../constants';

interface SparklineProps {
  snapshots: PriceSnapshot[];
  width?: number;
  height?: number;
}

export default function Sparkline({
  snapshots,
  width = 72,
  height = 28,
}: SparklineProps) {
  const points = snapshots.slice(-5);
  if (points.length < 2) {
    return <Svg width={width} height={height} />;
  }

  const prices = points.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;

  const poly = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((p.price - min) / span) * height;
      return `${x},${y}`;
    })
    .join(' ');

  const trend =
    points[points.length - 1].price < points[0].price
      ? COLORS.drop
      : COLORS.stable;

  return (
    <Svg width={width} height={height}>
      <Polyline
        points={poly}
        fill="none"
        stroke={trend}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
