import useGameStore from '@/store/useGameStore';
import { CANDY_CONFIG, DAMAGE_CONFIG } from '@/data/config';
import { Package, Wrench, ArrowRightToLine, X } from 'lucide-react';
import { useEffect } from 'react';

export default function ReturnedInventory() {
  const {
    returnedInventory,
    setShowReworkModal,
    setSelectedReturnedId,
    loadReturnedToTrain,
    reworkNotification,
    clearReworkNotification,
  } = useGameStore();

  useEffect(() => {
    if (reworkNotification) {
      const timer = setTimeout(() => {
        clearReworkNotification();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [reworkNotification, clearReworkNotification]);

  const totalCount = returnedInventory.reduce((sum, item) => sum + item.quantity, 0);

  const handleReworkClick = (id: string) => {
    setSelectedReturnedId(id);
    setShowReworkModal(true);
  };

  const handleLoadClick = (id: string) => {
    loadReturnedToTrain(id);
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 shadow-lg border-2 border-purple-200">
      <div className="flex items-center gap-2 mb-3">
        <Package className="w-6 h-6 text-purple-700" />
        <h3 className="text-lg font-bold text-purple-900">退货糖果</h3>
        <span className="text-sm text-purple-600 ml-auto">
          共 {totalCount} 个
        </span>
      </div>

      {reworkNotification && (
        <div className="mb-3 p-3 bg-purple-100 border border-purple-300 rounded-xl flex items-center justify-between gap-2 animate-pulse">
          <span className="text-sm text-purple-800">{reworkNotification}</span>
          <button
            onClick={clearReworkNotification}
            className="text-purple-500 hover:text-purple-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {returnedInventory.length === 0 ? (
        <div className="text-center py-8 text-purple-400">
          <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">暂无退货糖果</p>
          <p className="text-xs text-purple-300 mt-1">发车失败或错装会产生退货</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {returnedInventory.map((item) => {
            const candy = CANDY_CONFIG[item.type];
            const damage = DAMAGE_CONFIG[item.damageLevel];

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl p-3 shadow-sm border border-purple-100 hover:border-purple-300 transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{candy.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800">{candy.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: damage.color + '30', color: damage.color }}
                      >
                        {damage.emoji} {damage.name}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      数量: <b>{item.quantity}</b> 个
                      <span className="mx-1">·</span>
                      价值系数: <b style={{ color: damage.color }}>{(damage.coefficient * 100).toFixed(0)}%</b>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleReworkClick(item.id)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-sm font-medium
                      bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700
                      hover:from-amber-200 hover:to-orange-200 transition-all active:scale-95"
                  >
                    <Wrench className="w-4 h-4" />
                    再加工
                  </button>
                  <button
                    onClick={() => handleLoadClick(item.id)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-sm font-medium
                      bg-gradient-to-r from-green-100 to-emerald-100 text-green-700
                      hover:from-green-200 hover:to-emerald-200 transition-all active:scale-95"
                  >
                    <ArrowRightToLine className="w-4 h-4" />
                    装入车厢
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {returnedInventory.length > 0 && (
        <div className="mt-3 pt-3 border-t border-purple-200">
          <p className="text-xs text-purple-600">
            💡 提示：破损的糖果会降低最终品质评分，建议清洗或重熬后再装车
          </p>
        </div>
      )}
    </div>
  );
}
