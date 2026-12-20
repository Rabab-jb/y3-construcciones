import { useState } from "react";
export function BeforeAfter({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  const [value, setValue] = useState(50);
  return (
    <div className="comparison">
      <img src={before} alt="Estado anterior" />
      <img
        src={after}
        alt="Estado posterior"
        style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
      />
      <label>
        Comparar antes y después
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
