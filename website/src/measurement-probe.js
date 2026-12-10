// Intersect a scan line with a rounded rectangle. Transpose the axes
// for a vertical scan so both directions use the same corner geometry.
function scanSpan(coordinate, crossStart, crossSize, start, size, radius = 0) {
  const depth = Math.min(coordinate - crossStart, crossStart + crossSize - coordinate);
  if (depth < 0) return null;

  const cornerOffset = Math.max(0, radius - depth);
  const inset = radius - Math.sqrt(radius ** 2 - cornerOffset ** 2);
  return [start + inset, start + size - inset];
}

export function roundedBoundsAt({x, y}, shape) {
  const horizontal = scanSpan(y, shape.y, shape.height, shape.x, shape.width, shape.radius);
  if (!horizontal || x < horizontal[0] || x > horizontal[1]) return null;

  const [left, right] = horizontal;
  const [top, bottom] = scanSpan(x, shape.x, shape.width, shape.y, shape.height, shape.radius);
  return {left, right, top, bottom};
}

export function probeAt(point, shapes, border) {
  const bounds = roundedBoundsAt(point, border);
  if (!bounds) return null;

  const {x, y} = point;
  let {left, right, top, bottom} = bounds;

  for (const shape of shapes) {
    const horizontal = scanSpan(y, shape.y, shape.height, shape.x, shape.width, shape.radius);
    if (horizontal) {
      const [start, end] = horizontal;
      if (end <= x) left = Math.max(left, end);
      if (start >= x) right = Math.min(right, start);
    }

    const vertical = scanSpan(x, shape.x, shape.width, shape.y, shape.height, shape.radius);
    if (vertical) {
      const [start, end] = vertical;
      if (end <= y) top = Math.max(top, end);
      if (start >= y) bottom = Math.min(bottom, start);
    }
  }

  return {left, right, top, bottom};
}

export function formatLabel({left, right, top, bottom}, axis) {
  const width = Math.round(right - left);
  const height = Math.round(bottom - top);
  if (axis === 'horizontal') return `${width} px`;
  if (axis === 'vertical') return `${height} px`;
  return `${width} × ${height} px`;
}

// Text is part of the image being measured. Stop at the first ink boundary,
// whether the pointer starts on the background or inside a letter.
function textEdge(mask, x, y, end, horizontal) {
  if (!mask) return end;

  const {data, width, height, top, scale} = mask;
  const along = horizontal ? x : y - top;
  const across = Math.floor((horizontal ? y - top : x) * scale);
  const limit = horizontal ? width : height;
  if (across < 0 || across >= (horizontal ? height : width)) return end;

  const origin = Math.floor(along * scale);
  const offset = horizontal ? 0 : top;
  const target = (end - offset) * scale;
  const direction = target >= along * scale ? 1 : -1;
  const hasInk = index => {
    if (index < 0 || index >= limit) return false;
    const pixel = horizontal ? across * width + index : index * width + across;
    return data[pixel * 4 + 3] >= 64;
  };
  const startsOnInk = hasInk(origin);
  for (let index = origin + direction; ; index += direction) {
    const boundary = index + (direction < 0 ? 1 : 0);
    if (direction * (target - boundary) <= 0) return end;
    if (hasInk(index) !== startsOnInk) return boundary / scale + offset;
  }
}

export function measureTextEdges({x, y}, edges, mask) {
  return {
    left: textEdge(mask, x, y, edges.left, true),
    right: textEdge(mask, x, y, edges.right, true),
    top: textEdge(mask, x, y, edges.top, false),
    bottom: textEdge(mask, x, y, edges.bottom, false)
  };
}

export function probePath(point, {left, right, top, bottom}, axis, tick = 8) {
  const {x, y} = point;
  let lines = "";

  if (axis !== "vertical") {
    lines += `M${left} ${y}H${right}M${left} ${y - tick}v${2 * tick}M${right} ${y - tick}v${2 * tick}`;
  }
  if (axis !== "horizontal") {
    lines += `M${x} ${top}V${bottom}M${x - tick} ${top}h${2 * tick}M${x - tick} ${bottom}h${2 * tick}`;
  }
  return lines;
}
