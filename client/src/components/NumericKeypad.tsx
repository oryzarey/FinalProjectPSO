'use client';

import { Delete } from 'lucide-react';

interface NumericKeypadProps {
  onPress: (value: string) => void;
  onDelete: () => void;
  onClear: () => void;
}

export default function NumericKeypad({ onPress, onDelete, onClear }: NumericKeypadProps) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '.'];

  return (
    <div className="grid grid-cols-4 gap-2 bg-gray-50 p-4 rounded-t-3xl border-t border-gray-200">
      <div className="col-span-3 grid grid-cols-3 gap-2">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onPress(key)}
            className="h-14 bg-white rounded-xl text-xl font-bold text-gray-700 shadow-sm active:bg-gray-100 transition-colors"
          >
            {key}
          </button>
        ))}
      </div>
      <div className="col-span-1 flex flex-col gap-2">
        <button
          type="button"
          onClick={onClear}
          className="flex-1 bg-red-50 text-red-600 rounded-xl font-bold flex items-center justify-center active:bg-red-100"
        >
          C
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex-1 bg-gray-200 text-gray-700 rounded-xl flex items-center justify-center active:bg-gray-300"
        >
          <Delete size={24} />
        </button>
      </div>
    </div>
  );
}
