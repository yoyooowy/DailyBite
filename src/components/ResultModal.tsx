import { useEffect, useRef, useState } from "react";
import { TAG_COLORS, type Food } from "../data/foods";
import { copyText, openScheme } from "../utils/appLink";

interface ResultModalProps {
  food: Food | null;
  onClose: () => void;
  onAgain: () => void;
}

export default function ResultModal({ food, onClose, onAgain }: ResultModalProps) {
  const primaryRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [hint, setHint] = useState("");
  const hintTimer = useRef(0);

  const showHint = (text: string) => {
    setHint(text);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(""), 2400);
  };

  useEffect(() => {
    if (!food) return undefined;

    primaryRef.current?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(hintTimer.current);
    };
  }, [food]);

  if (!food) return null;

  const keyword = encodeURIComponent(food.name);
  const amapUrl = `https://uri.amap.com/search?keyword=${keyword}&src=web`;
  const meituanScheme = `imeituan://www.meituan.com/search?q=${keyword}`;
  const elemeScheme = `eleme://search?keyword=${keyword}`;

  const handleCopy = async () => {
    const ok = await copyText(food.name);
    showHint(ok ? `已复制「${food.name}」` : "复制失败，长按菜名手动复制吧");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-name"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
          ×
        </button>

        <p className="modal-kicker">今天的答案是</p>
        <span className="modal-emoji" aria-hidden="true">
          {food.emoji}
        </span>
        <h2 className="modal-name" id="result-name">
          {food.name}
        </h2>
        <div className="modal-meta">
          <span className="modal-tag" style={{ background: TAG_COLORS[food.tag] }}>
            {food.tag}
          </span>
          <span className="modal-price">{food.price > 0 ? `大概 ¥${food.price}` : "价格未知"}</span>
        </div>
        <p className="modal-note">{food.note}</p>

        <div className="modal-search">
          <a
            className="search-link"
            href={amapUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            🗺️ 高德看附近
          </a>
          <button type="button" className="search-link" onClick={handleCopy}>
            📋 复制菜名
          </button>
        </div>

        <div className="modal-apps">
          <button
            type="button"
            className="app-link"
            onClick={() =>
              openScheme(meituanScheme, () => showHint("没打开美团？先复制菜名去 App 里搜"))
            }
          >
            在美团 App 里搜
          </button>
          <button
            type="button"
            className="app-link"
            onClick={() =>
              openScheme(elemeScheme, () => showHint("没打开饿了么？先复制菜名去 App 里搜"))
            }
          >
            在饿了么里搜
          </button>
        </div>

        <p className="modal-hint" role="status" aria-live="polite">
          {hint}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onAgain}>
            再抽一次
          </button>
          <button type="button" className="btn btn--primary" ref={primaryRef} onClick={onClose}>
            就它了！
          </button>
        </div>
      </div>
    </div>
  );
}
