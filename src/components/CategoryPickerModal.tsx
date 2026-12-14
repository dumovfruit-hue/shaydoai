import React, { useState } from 'react';
import { Check, FolderPlus, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CategoryPickerModal: React.FC = () => {
  const {
    categoryPickerTarget,
    closeCategoryPicker,
    categories,
    categoryItems,
    addItemToCategory,
    removeItemFromCategory,
    createCategory,
  } = useApp();

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#D4AF37');
  const [creating, setCreating] = useState(false);

  if (!categoryPickerTarget) return null;

  const handleToggle = async (categoryId: string) => {
    const existing = categoryItems.find(
      (i) => i.categoryId === categoryId && i.refId === categoryPickerTarget.refId,
    );
    if (existing) {
      await removeItemFromCategory(existing.id);
    } else {
      await addItemToCategory({
        ...categoryPickerTarget,
        categoryId,
      });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const cat = await createCategory({
        name: newName.trim(),
        icon: 'Folder',
        color: newColor,
        description: 'Shaxsiy to‘plam',
      });
      await addItemToCategory({
        ...categoryPickerTarget,
        categoryId: cat.id,
      });
      setNewName('');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-xl border border-[#D4AF37]/25 bg-white dark:bg-[#0E1F1A] text-[#0F241D] dark:text-[#F5F2EB] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 dark:border-white/10">
          <div>
            <h3 className="font-semibold text-base">Kategoriyaga qo‘shish</h3>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate max-w-[280px]">
              {categoryPickerTarget.title}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCategoryPicker}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="space-y-2">
            {categories.map((cat) => {
              const checked = categoryItems.some(
                (i) => i.categoryId === cat.id && i.refId === categoryPickerTarget.refId,
              );
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleToggle(cat.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                    checked
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                      : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{cat.name}</div>
                      {cat.description && (
                        <div className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate">
                          {cat.description}
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                      checked
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07100D]'
                        : 'border-black/20 dark:border-white/20'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreate} className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">
              Yangi kategoriya yaratish va qo‘shish
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Masalan: Ota-onam uchun duolar"
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/15 dark:border-white/15 focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="w-9 h-9 rounded-lg border border-black/15 dark:border-white/15 bg-transparent cursor-pointer"
                title="Rang tanlash"
              />
              <button
                type="submit"
                disabled={creating || !newName.trim()}
                className="px-3 py-2 rounded-lg bg-[#D4AF37] text-[#07100D] text-sm font-semibold hover:bg-[#E2C05B] disabled:opacity-50 flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                {creating ? <FolderPlus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>Qo‘shish</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
