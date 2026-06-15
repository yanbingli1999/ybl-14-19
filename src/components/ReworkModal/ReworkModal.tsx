import useGameStore from '@/store/useGameStore';
import { CANDY_CONFIG, DAMAGE_CONFIG, REWORK_COST } from '@/data/config';
import { getReworkCost, downgradeSellCandy } from '@/engine/reworkSystem';
import { X, Sparkles, Flame, TrendingDown, Coins } from 'lucide-react';

export default function ReworkModal() {
  const {
    showReworkModal,
    selectedReturnedId,
    returnedInventory,
    profile,
    setShowReworkModal,
    setSelectedReturnedId,
    performRework,
  } = useGameStore();

  if (!showReworkModal || !selectedReturnedId) return null;

  const item = returnedInventory.find(i => i.id === selectedReturnedId);
  if (!item) return null;

  const candy = CANDY_CONFIG[item.type];
  const currentDamage = DAMAGE_CONFIG[item.damageLevel];

  const cleanCost = getReworkCost(item, 'clean');
  const reboilCost = getReworkCost(item, 'reboil');
  const sellResult = downgradeSellCandy(item);

  const nextDamageLevel = item.damageLevel > 0
    ? DAMAGE_CONFIG[(item.damageLevel - 1) as 0 | 1 | 2 | 3]
    : null;

  const canClean = item.damageLevel > 0 && profile.coins >= cleanCost;
  const canReboil = profile.coins >= reboilCost;

  const handleClose = () => {
    setShowReworkModal(false);
    setSelectedReturnedId(null);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform animate-bounce-in">
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="text-5xl mb-2">{candy.emoji}</div>
            <h2 className="text-2xl font-bold mb-1">{candy.name}</h2>
            <p className="text-white/90 text-sm">再加工工坊</p>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">当前状态</span>
              <span
                className="px-3 py-1 rounded-full text-sm font-semibold"
                style={{ backgroundColor: currentDamage.color + '30', color: currentDamage.color }}
              >
                {currentDamage.emoji} {currentDamage.name}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">数量</span>
              <span className="font-bold text-gray-800">{item.quantity} 个</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-600">当前金币</span>
              <span className="font-bold text-yellow-600 flex items-center gap-1">
                <Coins className="w-4 h-4" />
                {profile.coins}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => performRework(item.id, 'clean')}
              disabled={!canClean}
              className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all transform
                ${canClean
                  ? 'bg-gradient-to-r from-sky-50 to-blue-50 border-2 border-sky-200 hover:border-sky-400 hover:scale-[1.02] active:scale-[0.98]'
                  : 'bg-gray-100 border-2 border-gray-200 opacity-60 cursor-not-allowed'
                }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                ${canClean ? 'bg-gradient-to-br from-sky-400 to-blue-500' : 'bg-gray-300'}
              `}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-bold text-gray-800 flex items-center gap-2">
                  清洗
                  {nextDamageLevel && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/80" style={{ color: nextDamageLevel.color }}>
                      → {nextDamageLevel.name}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {item.damageLevel === 0
                    ? '已是完好状态'
                    : '降低一级破损等级'}
                </div>
              </div>
              <div className="text-right">
                {item.damageLevel > 0 && (
                  <>
                    <div className={`font-bold ${canClean ? 'text-yellow-600' : 'text-gray-400'}`}>
                      -{cleanCost}
                    </div>
                    <div className="text-xs text-gray-400 flex items-center justify-end gap-0.5">
                      <Coins className="w-3 h-3" />
                      ({REWORK_COST.clean}/个)
                    </div>
                  </>
                )}
              </div>
            </button>

            <button
              onClick={() => performRework(item.id, 'reboil')}
              disabled={!canReboil}
              className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all transform
                ${canReboil
                  ? 'bg-gradient-to-r from-rose-50 to-red-50 border-2 border-rose-200 hover:border-rose-400 hover:scale-[1.02] active:scale-[0.98]'
                  : 'bg-gray-100 border-2 border-gray-200 opacity-60 cursor-not-allowed'
                }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                ${canReboil ? 'bg-gradient-to-br from-rose-400 to-red-500' : 'bg-gray-300'}
              `}>
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-bold text-gray-800 flex items-center gap-2">
                  重熬
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/80" style={{ color: DAMAGE_CONFIG[0].color }}>
                    → {DAMAGE_CONFIG[0].name} ✨
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  完全恢复为完好状态
                </div>
              </div>
              <div className="text-right">
                <div className={`font-bold ${canReboil ? 'text-yellow-600' : 'text-gray-400'}`}>
                  -{reboilCost}
                </div>
                <div className="text-xs text-gray-400 flex items-center justify-end gap-0.5">
                  <Coins className="w-3 h-3" />
                  ({REWORK_COST.reboil}/个)
                </div>
              </div>
            </button>

            <button
              onClick={() => performRework(item.id, 'downgrade_sell')}
              className="w-full p-4 rounded-2xl flex items-center gap-4 transition-all transform
                bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-400 to-emerald-500">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-bold text-gray-800">降级出售</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  按当前破损度折价出售
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-green-600">
                  +{sellResult.coins}
                </div>
                <div className="text-xs text-gray-400 flex items-center justify-end gap-0.5">
                  <Coins className="w-3 h-3" />
                  金币
                </div>
              </div>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center">
              💡 建议：数量多或破损严重的糖果优先重熬，少量轻微破损可选择清洗
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
