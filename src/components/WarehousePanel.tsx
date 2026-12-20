import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Minus,
  PackageCheck,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { WarehouseCategory, WarehouseItem } from '../types/ghiras';

const CATEGORIES: WarehouseCategory[] = [
  'ضيافة وتغذية',
  'أدوات قرطاسية وأنشطة',
  'جوائز وهدايا',
  'مستلزمات رياضية',
  'مطبوعات وتصاميم',
  'أخرى',
];

export interface PurchaseWarehouseMatch {
  status: 'available' | 'low' | 'missing';
  matchedItem?: WarehouseItem;
}

export function analyzePurchaseAgainstWarehouse(
  itemTitle: string,
  requestedQty: number,
  warehouseItems: WarehouseItem[]
): PurchaseWarehouseMatch {
  const normalized = itemTitle.trim().toLowerCase();
  if (!normalized) return { status: 'missing' };

  const tokens = normalized.split(/\s+/).filter((t) => t.length >= 2);
  let best: WarehouseItem | undefined;
  let bestScore = 0;

  for (const w of warehouseItems) {
    const wName = w.name.toLowerCase();
    if (wName.includes(normalized) || normalized.includes(wName)) {
      best = w;
      bestScore = 10;
      break;
    }
    const overlap = tokens.filter((t) => wName.includes(t)).length;
    if (overlap > bestScore) {
      bestScore = overlap;
      best = w;
    }
  }

  if (!best || bestScore === 0) {
    return { status: 'missing' };
  }
  if (best.quantity >= requestedQty) {
    return { status: 'available', matchedItem: best };
  }
  return { status: 'low', matchedItem: best };
}

export const WarehousePanel: React.FC = () => {
  const { warehouseItems, addWarehouseItem, adjustWarehouseQty, deleteWarehouseItem } =
    useGhiras();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<WarehouseCategory | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<WarehouseCategory>('أدوات قرطاسية وأنشطة');
  const [quantity, setQuantity] = useState('1');
  const [minThreshold, setMinThreshold] = useState('5');
  const [unit, setUnit] = useState('قطعة');
  const [location, setLocation] = useState('المخزن الرئيسي');
  const [notes, setNotes] = useState('');

  const lowStockCount = useMemo(
    () => warehouseItems.filter((w) => w.quantity <= w.minThreshold).length,
    [warehouseItems]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return warehouseItems.filter((w) => {
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.location.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      );
    });
  }, [warehouseItems, query, catFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addWarehouseItem({
      name: name.trim(),
      category,
      quantity: Math.max(0, Number(quantity) || 0),
      minThreshold: Math.max(0, Number(minThreshold) || 0),
      unit: unit.trim() || 'قطعة',
      location: location.trim() || 'المخزن الرئيسي',
      notes: notes.trim() || undefined,
    });
    setName('');
    setQuantity('1');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
            <Boxes size={20} className="text-emerald-700" />
            <span>جرد المستودع المركزي</span>
          </h2>
          <p className="text-xs text-[#4a695c]">
            يُفحص كل طلب مشتريات تلقائياً مقابل رصيد المستودع قبل اعتماده للشراء الخارجي.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {lowStockCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-900 text-xs font-extrabold tabular-nums">
              <AlertTriangle size={14} />
              <span>{lowStockCount} صنف منخفض</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="px-4 py-2.5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} />
            <span>إضافة صنف</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-panel rounded-[24px] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
        >
          <input
            type="text"
            required
            placeholder="اسم الصنف (مثال: أقلام سبورة)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as WarehouseCategory)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="الكمية"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d] tabular-nums"
            />
            <input
              type="number"
              min={0}
              placeholder="حد التنبيه"
              value={minThreshold}
              onChange={(e) => setMinThreshold(e.target.value)}
              className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d] tabular-nums"
            />
          </div>
          <input
            type="text"
            placeholder="الوحدة (علبة / كرتون / قطعة)"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d]"
          />
          <input
            type="text"
            placeholder="موقع التخزين"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d]"
          />
          <input
            type="text"
            placeholder="ملاحظات اختيارية"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d]"
          />
          <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-xl bg-white/75 text-xs font-bold text-[#375549] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold cursor-pointer"
            >
              حفظ في المستودع
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#567165]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن صنف أو موقع تخزين..."
            className="w-full rounded-xl bg-white/75 border border-white pr-9 pl-3 py-2.5 text-xs font-bold text-[#0b261d]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as WarehouseCategory | 'all')}
          className="rounded-xl bg-white/75 border border-white px-3 py-2.5 text-xs font-bold text-[#0b261d]"
        >
          <option value="all">كل التصنيفات</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="glass-panel rounded-[26px] overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-[#0b261d]/10 text-[#375549]">
              <th className="py-3 px-4 font-extrabold">الصنف</th>
              <th className="py-3 px-3 font-extrabold">التصنيف</th>
              <th className="py-3 px-3 font-extrabold">الكمية المتوفرة</th>
              <th className="py-3 px-3 font-extrabold">حد التنبيه</th>
              <th className="py-3 px-3 font-extrabold">الموقع</th>
              <th className="py-3 px-3 font-extrabold">الحالة</th>
              <th className="py-3 px-3 font-extrabold text-center">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0b261d]/6">
            {filtered.map((item) => {
              const isLow = item.quantity <= item.minThreshold;
              return (
                <tr key={item.id} className="hover:bg-white/40 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-extrabold text-[#0b261d]">{item.name}</p>
                    {item.notes && <p className="text-[11px] text-[#567165]">{item.notes}</p>}
                  </td>
                  <td className="py-3 px-3 font-bold text-[#375549]">{item.category}</td>
                  <td className="py-3 px-3">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustWarehouseQty(item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#0b261d]/12 flex items-center justify-center hover:bg-rose-50 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="font-extrabold text-sm tabular-nums min-w-[36px] text-center">
                        {item.quantity}
                      </span>
                      <span className="text-[11px] text-[#4a695c]">{item.unit}</span>
                      <button
                        type="button"
                        onClick={() => adjustWarehouseQty(item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#0b261d]/12 flex items-center justify-center hover:bg-emerald-50 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-bold text-[#4a695c] tabular-nums">
                    {item.minThreshold} {item.unit}
                  </td>
                  <td className="py-3 px-3 font-bold text-[#375549]">{item.location}</td>
                  <td className="py-3 px-3">
                    {isLow ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 text-amber-900 font-extrabold text-[11px]">
                        <AlertTriangle size={12} />
                        منخفض
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-900 font-extrabold text-[11px]">
                        <PackageCheck size={12} />
                        متوفر
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => deleteWarehouseItem(item.id)}
                      title="حذف الصنف"
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#567165] font-bold">
                  لا توجد أصناف مطابقة للبحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
