export interface CopyGuardElementLike {
  tagName?: string;
  isContentEditable?: boolean;
  closest?: (selector: string) => unknown;
  parentElement?: CopyGuardElementLike | null;
}

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA']);

/**
 * Resolves a DOM Node (including Text nodes) to its nearest Element-like object.
 */
export function resolveElementLike(node: unknown): CopyGuardElementLike | null {
  if (!node || typeof node !== 'object') return null;
  const candidate = node as CopyGuardElementLike & { nodeType?: number };
  if (candidate.nodeType === 3) {
    return candidate.parentElement ?? null;
  }
  return candidate;
}

/**
 * Returns true if the target element is an editable form control (input, textarea, contenteditable)
 * where native Select-All (Ctrl/Cmd+A) and Copy should always work normally.
 */
export function isEditableControl(node: unknown): boolean {
  const el = resolveElementLike(node);
  if (!el) return false;
  if (el.tagName && EDITABLE_TAGS.has(el.tagName.toUpperCase())) {
    return true;
  }
  if (el.isContentEditable) {
    return true;
  }
  if (typeof el.closest === 'function') {
    return Boolean(el.closest('input, textarea, [contenteditable="true"]'));
  }
  return false;
}

/**
 * Returns true if copying from the given node is allowed — specifically inside
 * form controls or explicitly marked `.allow-select` user output regions.
 */
export function isCopyAllowedNode(node: unknown): boolean {
  const el = resolveElementLike(node);
  if (!el) return false;
  if (isEditableControl(el)) return true;
  if (typeof el.closest === 'function') {
    return Boolean(el.closest('.allow-select, input, textarea, [contenteditable="true"]'));
  }
  return false;
}
