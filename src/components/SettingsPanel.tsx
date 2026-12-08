import { useEffect, useMemo, useRef, useState } from "react";
import { TAG_COLORS, type CustomFoodInput, type Food } from "../data/foods";

interface SettingsPanelProps {
  foods: Food[];
  excludedIds: string[];
  onToggleExclude: (id: string) => void;
  onAdd: (input: CustomFoodInput) => void;
  onRemoveCustom: (id: string) => void;
  onClose: () => void;
}

/** 「我的口味」抽屉：排除不想吃的 + 自定义加菜 */
export default function SettingsPanel({
  foods,
  excludedIds,
  onToggleExclude,
  onAdd,
  onRemoveCustom,
  onClose,
}: SettingsPanelProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [price, setPrice] = useState("");
  const [spicy, setSpicy] = useState(false);
  const [hot, setHot] = useState(true);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const excluded = useMemo(() => new Set(excludedIds), [excludedIds]);

  const visible = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return foods;
    return foods.filter((food) => food.name.toLowerCase().includes(keyword));
  }, [foods, query]);

  const remaining = foods.length - excludedIds.length;

  const submit = () => {
    if (!name.trim()) return;
    onAdd({
      name,
      emoji,
      price: Number(price) || 0,
      spicy,
      hot,
    });
    setName("");
    setEmoji("");
    setPrice("");
    setSpicy(false);
    setHot(true);
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <h2 className="sheet-title" id="sheet-title">
              我的口味
            </h2>
            <p className="sheet-sub">关掉不想吃的，抽签只在剩下的里面挑</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>

        <div className="add-form">
          <div className="add-row">
            <input
              className="field field--emoji"
              value={emoji}
              maxLength={4}
              onChange={(event) => setEmoji(event.target.value)}
              placeholder="🍜"
              aria-label="图标"
            />
            <input
              className="field field--name"
              value={name}
              maxLength={20}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
              }}
              placeholder="加一道你自己常吃的，比如「楼下牛肉面」"
              aria-label="菜品名称"
            />
            <input
              className="field field--price"
              value={price}
              inputMode="numeric"
              onChange={(event) => setPrice(event.target.value.replace(/\D/g, "").slice(0, 3))}
              placeholder="¥"
              aria-label="价格"
            />
          </div>

          <div className="add-row add-row--foot">
            <button
              type="button"
              className="mini-chip"
              aria-pressed={spicy}
              onClick={() => setSpicy((value) => !value)}
            >
              🌶️ 辣的
            </button>
            <button
              type="button"
              className="mini-chip"
              aria-pressed={hot}
              onClick={() => setHot((value) => !value)}
            >
              🍲 热的
            </button>
            <button
              type="button"
              className="btn btn--primary add-btn"
              onClick={submit}
              disabled={!name.trim()}
            >
              添加
            </button>
          </div>
        </div>

        <input
          className="field sheet-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索菜品…"
          aria-label="搜索菜品"
        />

        <ul className="food-list">
          {visible.map((food) => {
            const off = excluded.has(food.id);
            const custom = food.id.startsWith("custom-");

            return (
              <li className={`food-row${off ? " is-off" : ""}`} key={food.id}>
                <span className="food-emoji" aria-hidden="true">
                  {food.emoji}
                </span>

                <span className="food-main">
                  <span className="food-name">{food.name}</span>
                  <span className="food-meta">
                    <em
                      className="food-tag"
                      style={{ background: TAG_COLORS[food.tag] }}
                    >
                      {food.tag}
                    </em>
                    {food.price > 0 && <span>¥{food.price}</span>}
                  </span>
                </span>

                {custom && (
                  <button
                    type="button"
                    className="row-remove"
                    onClick={() => onRemoveCustom(food.id)}
                    aria-label={`删除 ${food.name}`}
                    title="删除"
                  >
                    ×
                  </button>
                )}

                <button
                  type="button"
                  role="switch"
                  aria-checked={off}
                  aria-label={`不吃 ${food.name}`}
                  className="switch"
                  onClick={() => onToggleExclude(food.id)}
                >
                  <span className="switch-knob" />
                </button>
              </li>
            );
          })}

          {visible.length === 0 && <li className="food-empty">没找到这个菜</li>}
        </ul>

        <p className="sheet-foot">
          已排除 {excludedIds.length} 道 · 还能抽 <b>{Math.max(remaining, 0)}</b> 道
        </p>
      </div>
    </div>
  );
}
