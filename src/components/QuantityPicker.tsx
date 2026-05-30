'use client';

import { useState } from 'react';

interface QuantityPickerProps {
  min?: number;
  max?: number;
  onQuantityChange: (quantity: number) => void;
}

export function QuantityPicker({ min = 1, max = 99, onQuantityChange }: QuantityPickerProps) {
  const [quantity, setQuantity] = useState(1);

  const handleChange = (newQuantity: number) => {
    const clamped = Math.max(min, Math.min(max, newQuantity));
    setQuantity(clamped);
    onQuantityChange(clamped);
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border border-ink/10 bg-paper p-2">
      <button
        onClick={() => handleChange(quantity - 1)}
        disabled={quantity <= min}
        className="flex h-8 w-8 items-center justify-center rounded hover:bg-ink/5 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        −
      </button>
      <input
        type="number"
        value={quantity}
        onChange={(e) => handleChange(Number(e.target.value))}
        min={min}
        max={max}
        className="w-12 text-center text-sm font-medium outline-none"
      />
      <button
        onClick={() => handleChange(quantity + 1)}
        disabled={quantity >= max}
        className="flex h-8 w-8 items-center justify-center rounded hover:bg-ink/5 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        +
      </button>
    </div>
  );
}
