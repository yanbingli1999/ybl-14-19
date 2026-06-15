import { Carriage } from '@/types';
import { CANDY_CONFIG } from '@/data/config';
import { getLoadPercentage, getAverageQuality, getCarriageQualityBreakdown } from '@/engine/loadingSystem';

interface CarriageCardProps {
  carriage: Carriage;
}

export default function CarriageCard({ carriage }: CarriageCardProps) {
  const config = CANDY_CONFIG[carriage.candyType];
  const loadPercent = getLoadPercentage(carriage);
  const isFull = loadPercent >= 100;
  const avgQuality = getAverageQuality(carriage);
  const qualityBreakdown = getCarriageQualityBreakdown(carriage);
  const hasMixedQuality = carriage.currentLoad > 0 && (
    qualityBreakdown.clean > 0 || qualityBreakdown.normal > 0 || qualityBreakdown.damaged > 0
  );

  const getQualityBadge = () => {
    if (carriage.currentLoad === 0) return null;
    if (avgQuality >= 0.95) return { text: '极品', color: '#22c55e', bg: 'bg-green-100' };
    if (avgQuality >= 0.85) return { text: '优秀', color: '#4ade80', bg: 'bg-green-50' };
    if (avgQuality >= 0.7) return { text: '良好', color: '#eab308', bg: 'bg-yellow-50' };
    if (avgQuality >= 0.5) return { text: '一般', color: '#f97316', bg: 'bg-orange-50' };
    return { text: '低劣', color: '#ef4444', bg: 'bg-red-50' };
  };

  const badge = getQualityBadge();

  return (
    <div
      className="relative flex flex-col items-center p-2 rounded-xl bg-gradient-to-b from-gray-100 to-gray-200 shadow-md border-2 border-gray-300 min-w-[70px] sm:min-w-[80px]"
      style={{
        borderColor: config.color + '40',
      }}
    >
      <div
        className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-gray-400"
        style={{ backgroundColor: config.color }}
      />
      <div
        className="absolute -top-1 left-1/4 -translate-x-1/2 w-3 h-3 rounded-full"
        style={{ backgroundColor: config.color }}
      />
      <div
        className="absolute -top-1 right-1/4 translate-x-1/2 w-3 h-3 rounded-full"
        style={{ backgroundColor: config.color }}
      />

      <div className="text-2xl sm:text-3xl mb-1 relative">
        {config.emoji}
        {badge && (
          <span
            className="absolute -top-1 -right-3 text-[9px] font-bold px-1 rounded-sm shadow-sm"
            style={{ color: badge.color, backgroundColor: badge.bg }}
            title={`品质评分: ${Math.round(avgQuality * 100)}分`}
          >
            {badge.text}
          </span>
        )}
      </div>

      <div className="text-xs font-bold text-gray-700 mb-1">
        {carriage.currentLoad}/{carriage.capacity}
      </div>

      <div className="w-full h-2 bg-gray-300 rounded-full overflow-hidden relative">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.min(loadPercent, 100)}%`,
            backgroundColor: config.color,
            boxShadow: isFull ? `0 0 8px ${config.color}` : 'none',
          }}
        />
      </div>

      {hasMixedQuality && carriage.currentLoad > 0 && (
        <div className="w-full mt-1.5 h-1.5 bg-gray-200 rounded-full overflow-hidden flex">
          {qualityBreakdown.perfect > 0 && (
            <div
              className="h-full bg-green-500"
              style={{ width: `${(qualityBreakdown.perfect / carriage.currentLoad) * 100}%` }}
              title={`完好: ${qualityBreakdown.perfect}个`}
            />
          )}
          {qualityBreakdown.clean > 0 && (
            <div
              className="h-full bg-sky-400"
              style={{ width: `${(qualityBreakdown.clean / carriage.currentLoad) * 100}%` }}
              title={`清洗: ${qualityBreakdown.clean}个`}
            />
          )}
          {qualityBreakdown.normal > 0 && (
            <div
              className="h-full bg-yellow-400"
              style={{ width: `${(qualityBreakdown.normal / carriage.currentLoad) * 100}%` }}
              title={`一般: ${qualityBreakdown.normal}个`}
            />
          )}
          {qualityBreakdown.damaged > 0 && (
            <div
              className="h-full bg-red-400"
              style={{ width: `${(qualityBreakdown.damaged / carriage.currentLoad) * 100}%` }}
              title={`破损: ${qualityBreakdown.damaged}个`}
            />
          )}
        </div>
      )}

      {isFull && (
        <div className="absolute -top-2 -right-2 text-lg animate-bounce">✨</div>
      )}
    </div>
  );
}
