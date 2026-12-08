/** 复制文本，尽量兼容旧环境（非安全上下文也能用） */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * 尝试用 URL Scheme 唤起 App。
 * 浏览器无法拿到「是否唤起成功」的回调，所以只能：跳过去，然后等一小会儿看页面还在不在前台。
 */
export function openScheme(scheme: string, onFail: () => void): void {
  const startedAt = Date.now();

  try {
    window.location.href = scheme;
  } catch {
    onFail();
    return;
  }

  window.setTimeout(() => {
    // 仍然停留在当前页面、且没被切到后台，基本可以判定没唤起成功
    const stillHere = !document.hidden && Date.now() - startedAt < 3000;
    if (stillHere) onFail();
  }, 1400);
}
