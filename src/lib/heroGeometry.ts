export interface SlotGeometry {
  clipInitial: string;
  dx: number;
  dy: number;
  scaleInitial: number;
  slotRect: DOMRect;
  stageRect: DOMRect;
}

/**
 * Заранее вычисляет геометрию начального положения фотографии относительно
 * полноэкранной сцены (без анимации width/height на каждом кадре).
 */
export function computeSlotGeometry(
  stageEl: HTMLElement,
  slotEl: HTMLElement
): SlotGeometry {
  const stage = stageEl.getBoundingClientRect();
  const slot = slotEl.getBoundingClientRect();

  const top = Math.max(0, slot.top - stage.top);
  const right = Math.max(0, stage.right - slot.right);
  const bottom = Math.max(0, stage.bottom - slot.bottom);
  const left = Math.max(0, slot.left - stage.left);

  const stageCx = stage.left + stage.width / 2;
  const stageCy = stage.top + stage.height / 2;
  const slotCx = slot.left + slot.width / 2;
  const slotCy = slot.top + slot.height / 2;

  const dx = slotCx - stageCx;
  const dy = slotCy - stageCy;

  // Минимальный масштаб, гарантирующий 100% покрытие слота без зазоров по обеим осям
  const scaleInitial = Math.min(
    1,
    Math.max(
      slot.width / Math.max(1, stage.width),
      slot.height / Math.max(1, stage.height)
    )
  );

  return {
    clipInitial: `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px)`,
    dx,
    dy,
    scaleInitial,
    slotRect: slot,
    stageRect: stage,
  };
}
