import type { WatermarkContent, WatermarkFont, WatermarkText } from './interface'
import { toRaw } from 'vue'

/** Line gap between multi-line text, same as antdv-next. */
export const FONT_GAP = 3

export type ResolvedFont = Required<WatermarkFont>

export interface WatermarkContentLine {
  text: string
  font: ResolvedFont
}

function isWatermarkText(content: WatermarkContent | null | undefined): content is WatermarkText {
  return typeof content === 'object' && content !== null && !Array.isArray(content)
}

/** Canvas `font` shorthand of a resolved font (`none` is not a valid font-style and would void the whole value). */
export function getCanvasFont(font: ResolvedFont, ratio = 1, lineHeight?: number) {
  const fontStyle = font.fontStyle === 'none' ? 'normal' : font.fontStyle
  const mergedLineHeight = lineHeight === undefined ? '' : `/${lineHeight}px`
  return `${fontStyle} normal ${font.fontWeight} ${Number(font.fontSize) * ratio}px${mergedLineHeight} ${font.fontFamily}`
}

/** One entry per line: the font of a `WatermarkText` is merged over the base font (`undefined` fields are ignored). */
export function getContentLines(
  content: WatermarkContent | WatermarkContent[] | undefined | null,
  font: ResolvedFont,
): WatermarkContentLine[] {
  if (content === undefined || content === null)
    return []
  const list = Array.isArray(content) ? content : [content]
  return list.map((item) => {
    const merged: Record<string, unknown> = { ...font }
    const override: Record<string, unknown> = isWatermarkText(item) ? { ...item.font } : {}
    Object.keys(override).forEach((key) => {
      if (override[key] !== undefined)
        merged[key] = override[key]
    })
    // a gradient / pattern read from reactive props is a proxy, which the canvas does not accept as `fillStyle`
    merged.color = toRaw(merged.color)
    const text = isWatermarkText(item) ? item.text : item
    return { text: String(text ?? ''), font: merged as unknown as ResolvedFont }
  })
}

function prepareCanvas(width: number, height: number, ratio = 1) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const realWidth = width * ratio
  const realHeight = height * ratio
  canvas.setAttribute('width', `${realWidth}px`)
  canvas.setAttribute('height', `${realHeight}px`)
  ctx?.save()
  return [ctx, canvas, realWidth, realHeight] as const
}

/** `false` in SSR and in environments without a 2d canvas (e.g. jsdom). */
export function getCanvasContext() {
  if (typeof document === 'undefined')
    return null
  try {
    return document.createElement('canvas').getContext('2d')
  }
  catch {
    return null
  }
}

/** Size of one watermark: explicit `width` / `height`, otherwise measured from the text (every line with its own font). */
export function getMarkSize(
  ctx: CanvasRenderingContext2D,
  options: { width?: number, height?: number, image?: string, lines: WatermarkContentLine[] },
): [width: number, height: number] {
  const { width, height, image, lines } = options
  let defaultWidth = 120
  let defaultHeight = 64
  if (!image && ctx.measureText && lines.length) {
    const sizes = lines.map(({ text, font }) => {
      ctx.font = getCanvasFont(font)
      const metrics = ctx.measureText(text)
      const lineHeight = (metrics.fontBoundingBoxAscent ?? 0) + (metrics.fontBoundingBoxDescent ?? 0)
      return [metrics.width, lineHeight || Number(font.fontSize) * 1.2]
    })
    defaultWidth = Math.ceil(Math.max(...sizes.map(size => size[0]!)))
    // every line is rounded up on its own: lines of one font keep the height of 0.2.0 (`ceil(lineHeight) * lines`)
    defaultHeight = sizes.reduce((total, size) => total + Math.ceil(size[1]!), 0) + (lines.length - 1) * FONT_GAP
  }
  return [width ?? defaultWidth, height ?? defaultHeight]
}

/**
 * Draws one watermark (text or image), rotates it and lays it out as a staggered, repeatable tile.
 * Returns `[dataURL, tileWidth, tileHeight]` in css pixels, or `null` when no canvas is available.
 */
export function getClips(
  content: WatermarkContentLine[] | HTMLImageElement,
  rotate: number,
  ratio: number,
  width: number,
  height: number,
  gapX: number,
  gapY: number,
): [dataURL: string, width: number, height: number] | null {
  // ================= Text / Image =================
  const [ctx, canvas, contentWidth, contentHeight] = prepareCanvas(width, height, ratio)
  if (!ctx)
    return null

  if (!Array.isArray(content)) {
    ctx.drawImage(content, 0, 0, contentWidth, contentHeight)
  }
  else {
    ctx.textBaseline = 'top'
    let lineTop = 0
    content.forEach(({ text, font }) => {
      const { color, textAlign } = font
      ctx.font = getCanvasFont(font, ratio, height)
      ctx.fillStyle = color
      ctx.textAlign = textAlign
      const x = textAlign === 'center' ? contentWidth / 2 : textAlign === 'right' || textAlign === 'end' ? contentWidth : 0
      ctx.fillText(text, x, lineTop)
      lineTop += Number(font.fontSize) * ratio + FONT_GAP * ratio
    })
  }

  // ==================== Rotate ====================
  const angle = (Math.PI / 180) * Number(rotate)
  const maxSize = Math.max(width, height)
  const [rCtx, rCanvas, realMaxSize] = prepareCanvas(maxSize, maxSize, ratio)
  if (!rCtx)
    return null
  rCtx.translate(realMaxSize / 2, realMaxSize / 2)
  rCtx.rotate(angle)
  if (contentWidth > 0 && contentHeight > 0)
    rCtx.drawImage(canvas, -contentWidth / 2, -contentHeight / 2)

  // Bounding box of the rotated content
  const rotatePos = (x: number, y: number) => [
    x * Math.cos(angle) - y * Math.sin(angle),
    x * Math.sin(angle) + y * Math.cos(angle),
  ] as const
  let left = 0
  let right = 0
  let top = 0
  let bottom = 0
  const halfWidth = contentWidth / 2
  const halfHeight = contentHeight / 2
  const corners = [
    [-halfWidth, -halfHeight],
    [halfWidth, -halfHeight],
    [halfWidth, halfHeight],
    [-halfWidth, halfHeight],
  ] as const
  corners.forEach(([x, y]) => {
    const [targetX, targetY] = rotatePos(x, y)
    left = Math.min(left, targetX)
    right = Math.max(right, targetX)
    top = Math.min(top, targetY)
    bottom = Math.max(bottom, targetY)
  })

  const cutLeft = left + realMaxSize / 2
  const cutTop = top + realMaxSize / 2
  const cutWidth = right - left
  const cutHeight = bottom - top

  // ================ Fill Alternate ================
  const realGapX = gapX * ratio
  const realGapY = gapY * ratio
  const filledWidth = (cutWidth + realGapX) * 2
  const filledHeight = cutHeight + realGapY
  const [fCtx, fCanvas] = prepareCanvas(filledWidth, filledHeight)
  if (!fCtx)
    return null

  const drawImg = (targetX = 0, targetY = 0) => {
    // a zero sized source (e.g. `width: 0`) makes `drawImage` throw
    if (cutWidth <= 0 || cutHeight <= 0)
      return
    fCtx.drawImage(rCanvas, cutLeft, cutTop, cutWidth, cutHeight, targetX, targetY, cutWidth, cutHeight)
  }
  drawImg()
  drawImg(cutWidth + realGapX, -cutHeight / 2 - realGapY / 2)
  drawImg(cutWidth + realGapX, +cutHeight / 2 + realGapY / 2)

  return [fCanvas.toDataURL(), filledWidth / ratio, filledHeight / ratio]
}

/** Position / size of the layer for a given `gap` and `offset` (same rules as antdv-next). */
export function getLayerStyle(gap: [number, number], offset?: [number, number]) {
  const [gapX, gapY] = gap
  const gapXCenter = gapX / 2
  const gapYCenter = gapY / 2
  let positionLeft = (offset?.[0] ?? gapXCenter) - gapXCenter
  let positionTop = (offset?.[1] ?? gapYCenter) - gapYCenter
  const style: Record<string, string> = {}
  if (positionLeft > 0) {
    style.left = `${positionLeft}px`
    style.width = `calc(100% - ${positionLeft}px)`
    positionLeft = 0
  }
  if (positionTop > 0) {
    style.top = `${positionTop}px`
    style.height = `calc(100% - ${positionTop}px)`
    positionTop = 0
  }
  style['background-position'] = `${positionLeft}px ${positionTop}px`
  return style
}
