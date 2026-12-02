export interface Point2D {
  x: number;
  y: number;
}

export interface CornerBox {
  /** Normalized 0..1 coordinates inside the 3:4 viewfinder */
  nx: number;
  ny: number;
  nw: number;
  nh: number;
}

export interface CornerDetectionResult {
  corners: [Point2D, Point2D, Point2D, Point2D] | null; // TL, TR, BL, BR
  hits: [boolean, boolean, boolean, boolean];
  boxes: [CornerBox | null, CornerBox | null, CornerBox | null, CornerBox | null];
  sharpness: number;
}

export interface OnDeviceScanResult {
  detected_answers: Record<string, string>;
  student_id: string;
  score_data: {
    score: number;
    total_marks: number;
    correct: number;
    wrong: number;
    blank: number;
    multiple: number;
    attempted: number;
    percentage: number;
    passed: boolean;
  };
  overlay_data_url: string;
  elapsed_ms: number;
}

// 4 ZipGrade-style viewfinder windows (normalized 0..1 inside 3:4 portrait frame)
export const VIEWFINDER_WINDOWS: [number, number, number, number][] = [
  [0.03, 0.08, 0.23, 0.23], // TL
  [0.77, 0.08, 0.97, 0.23], // TR
  [0.03, 0.77, 0.23, 0.92], // BL
  [0.77, 0.77, 0.97, 0.92], // BR
];

function findCornerInWindow(
  gray: Uint8Array,
  w: number,
  h: number,
  rx0: number,
  ry0: number,
  rx1: number,
  ry1: number
): { center: Point2D; box: CornerBox } | null {
  const xStart = Math.max(1, Math.floor(rx0 * w));
  const yStart = Math.max(1, Math.floor(ry0 * h));
  const xEnd = Math.min(w - 2, Math.floor(rx1 * w));
  const yEnd = Math.min(h - 2, Math.floor(ry1 * h));

  let sum = 0;
  let cnt = 0;
  let minVal = 255;
  for (let y = yStart; y < yEnd; y++) {
    const row = y * w;
    for (let x = xStart; x < xEnd; x++) {
      const v = gray[row + x];
      sum += v;
      if (v < minVal) minVal = v;
      cnt++;
    }
  }
  if (cnt === 0) return null;
  const mean = sum / cnt;
  // Require clear contrast between black marker and screen/paper background
  if (mean - minVal < 30) return null;

  const thresh = minVal + (mean - minVal) * 0.45;
  let darkCount = 0;
  let sumX = 0;
  let sumY = 0;
  let minX = xEnd;
  let maxX = xStart;
  let minY = yEnd;
  let maxY = yStart;

  for (let y = yStart; y < yEnd; y++) {
    const row = y * w;
    for (let x = xStart; x < xEnd; x++) {
      if (gray[row + x] < thresh) {
        darkCount++;
        sumX += x;
        sumY += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const ratio = darkCount / cnt;
  if (ratio < 0.015 || ratio > 0.48) return null;

  const cx = sumX / darkCount;
  const cy = sumY / darkCount;
  const maxR2 = Math.pow(Math.min(xEnd - xStart, yEnd - yStart) * 0.35, 2);

  let near = 0;
  let refSumX = 0;
  let refSumY = 0;
  let bMinX = xEnd;
  let bMaxX = xStart;
  let bMinY = yEnd;
  let bMaxY = yStart;

  for (let y = yStart; y < yEnd; y++) {
    const row = y * w;
    for (let x = xStart; x < xEnd; x++) {
      if (gray[row + x] < thresh) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= maxR2) {
          near++;
          refSumX += x;
          refSumY += y;
          if (x < bMinX) bMinX = x;
          if (x > bMaxX) bMaxX = x;
          if (y < bMinY) bMinY = y;
          if (y > bMaxY) bMaxY = y;
        }
      }
    }
  }
  if (near === 0 || near / darkCount < 0.50) return null;

  const bw = bMaxX - bMinX + 1;
  const bh = bMaxY - bMinY + 1;
  if (bw < 3 || bh < 3) return null;
  const aspect = bw / bh;
  if (aspect < 0.55 || aspect > 1.8) return null;

  return {
    center: { x: refSumX / near, y: refSumY / near },
    box: {
      nx: Math.max(0, (bMinX - 1) / w),
      ny: Math.max(0, (bMinY - 1) / h),
      nw: Math.min(1, (bw + 2) / w),
      nh: Math.min(1, (bh + 2) / h),
    },
  };
}

export function detectFourCornersAndSharpness(
  gray: Uint8Array,
  w: number,
  h: number
): CornerDetectionResult {
  const r0 = findCornerInWindow(gray, w, h, ...VIEWFINDER_WINDOWS[0]);
  const r1 = findCornerInWindow(gray, w, h, ...VIEWFINDER_WINDOWS[1]);
  const r2 = findCornerInWindow(gray, w, h, ...VIEWFINDER_WINDOWS[2]);
  const r3 = findCornerInWindow(gray, w, h, ...VIEWFINDER_WINDOWS[3]);

  let gradSum = 0;
  let gradCnt = 0;
  for (let y = Math.floor(h * 0.25); y < Math.floor(h * 0.75); y += 3) {
    const row = y * w;
    for (let x = Math.floor(w * 0.2); x < Math.floor(w * 0.8); x += 3) {
      gradSum +=
        Math.abs(gray[row + x] - gray[row + x + 1]) +
        Math.abs(gray[row + x] - gray[row + w + x]);
      gradCnt++;
    }
  }
  const sharpness = gradCnt ? Math.round((gradSum / gradCnt) * 10) : 0;

  return {
    corners: r0 && r1 && r2 && r3 ? [r0.center, r1.center, r2.center, r3.center] : null,
    hits: [Boolean(r0), Boolean(r1), Boolean(r2), Boolean(r3)],
    boxes: [r0?.box ?? null, r1?.box ?? null, r2?.box ?? null, r3?.box ?? null],
    sharpness,
  };
}

function computeHomographyFromUnitSquare(
  tl: Point2D,
  tr: Point2D,
  bl: Point2D,
  br: Point2D
): number[] {
  const src: [number, number][] = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ];
  const dst: [number, number][] = [
    [tl.x, tl.y],
    [tr.x, tr.y],
    [bl.x, bl.y],
    [br.x, br.y],
  ];

  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [sx, sy] = src[i];
    const [dx, dy] = dst[i];
    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy, dx]);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy, dy]);
  }

  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let r = col + 1; r < 8; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    }
    [A[col], A[pivot]] = [A[pivot], A[col]];
    const div = A[col][col] || 1e-9;
    for (let j = col; j < 9; j++) A[col][j] /= div;
    for (let r = 0; r < 8; r++) {
      if (r === col) continue;
      const factor = A[r][col];
      for (let j = col; j < 9; j++) A[r][j] -= factor * A[col][j];
    }
  }

  return [
    A[0][8], A[1][8], A[2][8],
    A[3][8], A[4][8], A[5][8],
    A[6][8], A[7][8], 1,
  ];
}

function projectPoint(H: number[], nx: number, ny: number): Point2D {
  const denom = H[6] * nx + H[7] * ny + H[8] || 1e-9;
  return {
    x: (H[0] * nx + H[1] * ny + H[2]) / denom,
    y: (H[3] * nx + H[4] * ny + H[5]) / denom,
  };
}

function sampleBubbleInnerMean(
  gray: Uint8Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number
): number {
  let innerSum = 0;
  let innerCnt = 0;
  const rInner2 = radius * radius;
  const box = Math.ceil(radius);

  const x0 = Math.max(0, Math.floor(cx - box));
  const x1 = Math.min(w - 1, Math.ceil(cx + box));
  const y0 = Math.max(0, Math.floor(cy - box));
  const y1 = Math.min(h - 1, Math.ceil(cy + box));

  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      if (dx * dx + dy * dy <= rInner2) {
        innerSum += gray[row + x];
        innerCnt++;
      }
    }
  }
  return innerCnt > 0 ? innerSum / innerCnt : 255;
}

function sampleBubbleFillScore(
  gray: Uint8Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number
): { contrast: number; innerMean: number } {
  // Check small +/-2px micro-offsets to tolerate slight perspective/corner jitter
  let bestInner = 255;
  const step = Math.max(1, Math.round(radius * 0.22));
  for (const dy of [-step, 0, step]) {
    for (const dx of [-step, 0, step]) {
      const m = sampleBubbleInnerMean(gray, w, h, cx + dx, cy + dy, radius * 0.85);
      if (m < bestInner) bestInner = m;
    }
  }

  let outerSum = 0;
  let outerCnt = 0;
  const rOuterMin2 = Math.pow(radius * 1.4, 2);
  const rOuterMax2 = Math.pow(radius * 2.3, 2);
  const box = Math.ceil(radius * 2.3);
  const x0 = Math.max(0, Math.floor(cx - box));
  const x1 = Math.min(w - 1, Math.ceil(cx + box));
  const y0 = Math.max(0, Math.floor(cy - box));
  const y1 = Math.min(h - 1, Math.ceil(cy + box));

  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rOuterMin2 && d2 <= rOuterMax2) {
        outerSum += gray[row + x];
        outerCnt++;
      }
    }
  }
  const outerMean = outerCnt > 0 ? outerSum / outerCnt : 255;
  return {
    contrast: Math.max(0, outerMean - bestInner),
    innerMean: bestInner,
  };
}

export function evaluateOmrOnDevice(
  canvas: HTMLCanvasElement,
  template: any,
  answerKey: Record<string, string>,
  corners: [Point2D, Point2D, Point2D, Point2D],
  marksPerRight: number = 3,
  negativeMarks: number = 1,
  passPercentage: number = 36
): OnDeviceScanResult {
  const t0 = performance.now();
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const imgData = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < imgData.length; i += 4, j++) {
    gray[j] = (imgData[i] * 77 + imgData[i + 1] * 150 + imgData[i + 2] * 29) >> 8;
  }

  const H = computeHomographyFromUnitSquare(corners[0], corners[1], corners[2], corners[3]);
  const sheetW = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
  const bubbleRadius = Math.max(3, sheetW * 0.0115);

  let studentId = '';
  const studentIdGrid = template?.studentId;
  if (Array.isArray(studentIdGrid)) {
    for (const col of studentIdGrid) {
      let bestDigit = '';
      let bestScore = 0;
      for (const [digit, coords] of Object.entries(col as Record<string, [number, number]>)) {
        const pt = projectPoint(H, coords[0], coords[1]);
        const { contrast } = sampleBubbleFillScore(gray, w, h, pt.x, pt.y, bubbleRadius);
        if (contrast > bestScore) {
          bestScore = contrast;
          bestDigit = digit;
        }
      }
      if (bestScore >= 16 && bestDigit) {
        studentId += bestDigit;
      }
    }
  }

  const qCoords = template?.questionCoordinates || {};
  const totalQuestions = template?.questionCount || 100;
  const detectedAnswers: Record<string, string> = {};
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  let multiple = 0;

  ctx.lineWidth = Math.max(2, sheetW * 0.004);

  for (let q = 1; q <= totalQuestions; q++) {
    const qStr = String(q);
    const opts = qCoords[qStr];
    if (!opts) continue;

    const scores: { opt: string; score: number; innerMean: number; pt: Point2D }[] = [];
    for (const [opt, coords] of Object.entries(opts as Record<string, [number, number]>)) {
      const pt = projectPoint(H, coords[0], coords[1]);
      const { contrast, innerMean } = sampleBubbleFillScore(gray, w, h, pt.x, pt.y, bubbleRadius);
      scores.push({ opt, score: contrast, innerMean, pt });
    }
    // Sort by darkest innerMean / highest local contrast
    scores.sort((a, b) => b.score - a.score);

    const top = scores[0];
    const second = scores[1];
    // Row baseline: average innerMean of the lightest 2 options (empty bubbles in this row)
    const byLightest = [...scores].sort((a, b) => b.innerMean - a.innerMean);
    const rowEmptyMean = byLightest.length >= 2 ? (byLightest[0].innerMean + byLightest[1].innerMean) / 2 : 255;
    const topRelDrop = top ? rowEmptyMean - top.innerMean : 0;
    const secondRelDrop = second ? rowEmptyMean - second.innerMean : 0;

    let detected = 'BLANK';

    if (!top || (top.score < 12 && topRelDrop < 12)) {
      detected = 'BLANK';
      blank++;
    } else if (
      second &&
      (second.score >= 16 || secondRelDrop >= 16) &&
      Math.max(second.score, secondRelDrop) > Math.max(top.score, topRelDrop) * 0.72
    ) {
      detected = 'MULTIPLE';
      multiple++;
    } else {
      detected = top.opt;
    }

    detectedAnswers[qStr] = detected;
    const expected = (answerKey[qStr] || '').toUpperCase();
    if (expected) {
      if (detected === expected) {
        correct++;
        ctx.strokeStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(top.pt.x, top.pt.y, bubbleRadius * 1.45, 0, Math.PI * 2);
        ctx.stroke();
      } else if (detected !== 'BLANK') {
        wrong++;
        if (top && detected !== 'MULTIPLE') {
          ctx.strokeStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(top.pt.x, top.pt.y, bubbleRadius * 1.45, 0, Math.PI * 2);
          ctx.stroke();
        }
        const expItem = scores.find((s) => s.opt === expected);
        if (expItem) {
          ctx.strokeStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(expItem.pt.x, expItem.pt.y, bubbleRadius * 1.35, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  const totalMarks = Math.round(totalQuestions * marksPerRight * 100) / 100;
  const rawScore = correct * marksPerRight - wrong * negativeMarks;
  const score = Math.round(rawScore * 100) / 100;
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 10000) / 100 : 0;

  return {
    detected_answers: detectedAnswers,
    student_id: studentId,
    score_data: {
      score,
      total_marks: totalMarks,
      correct,
      wrong,
      blank,
      multiple,
      attempted: totalQuestions - blank,
      percentage,
      passed: percentage >= passPercentage,
    },
    overlay_data_url: canvas.toDataURL('image/jpeg', 0.85),
    elapsed_ms: Math.round(performance.now() - t0),
  };
}
