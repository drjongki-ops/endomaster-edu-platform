"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

export type MarkerType = "orifice" | "horn";

export interface Marker {
  type: MarkerType;
  /** Normalized 0–1 position relative to the image's own bounding box. */
  x: number;
  /** Normalized 0–1 position relative to the image's own bounding box. */
  y: number;
}

export interface OrificeMarkerProps {
  /** e.g. '/exercises/teeth/mx1_occlusal.jpg' */
  imageUrl: string;
  /** e.g. 'MX1_occlusal_v1' — identifies which image version markers were taken against. */
  imageVersion: string;
  toothLabel?: string;
  /** Controlled mode: parent owns the marker list. */
  value?: Marker[];
  /** Uncontrolled mode: initial marker list, then managed internally. */
  defaultValue?: Marker[];
  onChange?: (markers: Marker[]) => void;
  /** true disables placing, deleting, and dragging markers (e.g. after submission). */
  disabled?: boolean;
}

const ORIFICE_COLOR = "#185FA5";
const HORN_COLOR = "#D85A30";

/** Pointer must move at least this many CSS px before a press counts as a drag rather than a tap. */
const DRAG_THRESHOLD_PX = 6;

type DragState = {
  index: number;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  moved: boolean;
  x: number;
  y: number;
};

function countByType(markers: Marker[]) {
  return markers.reduce(
    (acc, m) => {
      acc[m.type] += 1;
      return acc;
    },
    { orifice: 0, horn: 0 } as Record<MarkerType, number>,
  );
}

/** Per-type sequence number (1, 2, 3…) for each marker, in placement order. */
function displayNumbers(markers: Marker[]): number[] {
  const running: Record<MarkerType, number> = { orifice: 0, horn: 0 };
  return markers.map((m) => {
    running[m.type] += 1;
    return running[m.type];
  });
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

/**
 * Click-to-place O/X marker overlay on a tooth image. Tap a marker to
 * delete it; press-and-drag a marker to move it. Purely presentational —
 * it only reports the marker list via `onChange`; persistence is the
 * caller's job (e.g. a future OrificeMarkerExercise wrapper).
 *
 * Note: "실행 취소" only undoes the last *placement*, not a drag-move
 * (by design — see project notes). Dragging a marker to the wrong spot
 * just means dragging it again.
 */
export function OrificeMarker({
  imageUrl,
  imageVersion,
  toothLabel,
  value,
  defaultValue,
  onChange,
  disabled = false,
}: OrificeMarkerProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [internalMarkers, setInternalMarkers] = useState<Marker[]>(defaultValue ?? []);
  const [activeType, setActiveType] = useState<MarkerType>("orifice");
  const [dragState, setDragState] = useState<DragState | null>(null);
  // Guards against the browser's synthesized click (fired right after
  // pointerup) from also being interpreted as "place a new marker" on the
  // stage, immediately after a marker tap/drag was already handled.
  const suppressNextStageClick = useRef(false);

  const isControlled = value !== undefined;
  const markers = isControlled ? value : internalMarkers;
  const numbers = displayNumbers(markers);
  const counts = countByType(markers);

  function commit(next: Marker[]) {
    if (!isControlled) setInternalMarkers(next);
    onChange?.(next);
  }

  function handleStageClick(event: MouseEvent<SVGSVGElement>) {
    if (suppressNextStageClick.current) {
      suppressNextStageClick.current = false;
      return;
    }
    if (disabled || !imgRef.current) return;

    const rect = imgRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;

    commit([
      ...markers,
      { type: activeType, x: Math.round(x * 10000) / 10000, y: Math.round(y * 10000) / 10000 },
    ]);
  }

  function handleMarkerPointerDown(index: number, event: PointerEvent<SVGGElement>) {
    if (disabled) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragState({
      index,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      moved: false,
      x: markers[index].x,
      y: markers[index].y,
    });
  }

  function handleMarkerPointerMove(event: PointerEvent<SVGGElement>) {
    if (disabled || !dragState || event.pointerId !== dragState.pointerId || !imgRef.current) return;
    event.stopPropagation();

    const dxPx = event.clientX - dragState.startClientX;
    const dyPx = event.clientY - dragState.startClientY;

    if (!dragState.moved && Math.hypot(dxPx, dyPx) < DRAG_THRESHOLD_PX) return;

    const rect = imgRef.current.getBoundingClientRect();
    const x = clamp01((event.clientX - rect.left) / rect.width);
    const y = clamp01((event.clientY - rect.top) / rect.height);

    if (!dragState.moved) document.body.style.cursor = "grabbing";

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            moved: true,
            x: Math.round(x * 10000) / 10000,
            y: Math.round(y * 10000) / 10000,
          }
        : prev,
    );
  }

  function handleMarkerPointerUp(event: PointerEvent<SVGGElement>) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    event.stopPropagation();
    event.currentTarget.releasePointerCapture(event.pointerId);
    document.body.style.cursor = "";
    // Self-clearing: suppresses a click that immediately follows this same
    // gesture (if the browser synthesizes one), but can never get stuck
    // blocking a later, unrelated click if no such click ever arrives.
    suppressNextStageClick.current = true;
    setTimeout(() => {
      suppressNextStageClick.current = false;
    }, 0);

    if (!disabled) {
      if (dragState.moved) {
        commit(
          markers.map((m, i) => (i === dragState.index ? { ...m, x: dragState.x, y: dragState.y } : m)),
        );
      } else {
        commit(markers.filter((_, i) => i !== dragState.index));
      }
    }
    setDragState(null);
  }

  function handleMarkerPointerCancel(event: PointerEvent<SVGGElement>) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    document.body.style.cursor = "";
    setDragState(null);
  }

  function handleUndo() {
    if (disabled || markers.length === 0) return;
    commit(markers.slice(0, -1));
  }

  function handleClearAll() {
    if (disabled || markers.length === 0) return;
    commit([]);
  }

  return (
    <div className="flex flex-col gap-3" data-image-version={imageVersion}>
      {toothLabel && <p className="text-sm font-medium text-foreground">{toothLabel}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <TypeButton
          label="근관입구 (O)"
          count={counts.orifice}
          active={activeType === "orifice"}
          disabled={disabled}
          onClick={() => setActiveType("orifice")}
        />
        <TypeButton
          label="치수각 (X)"
          count={counts.horn}
          active={activeType === "horn"}
          disabled={disabled}
          onClick={() => setActiveType("horn")}
        />

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={disabled || markers.length === 0}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            실행 취소
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            disabled={disabled || markers.length === 0}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            전체 삭제
          </button>
        </div>
      </div>

      <div
        className="relative w-full select-none overflow-hidden rounded-lg border border-border bg-black/5"
        onDragStart={(e) => e.preventDefault()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={imageUrl}
          alt={toothLabel ?? "Tooth occlusal surface"}
          draggable={false}
          className="block h-auto w-full touch-manipulation"
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          onClick={handleStageClick}
          className={cn(
            "absolute inset-0 h-full w-full touch-manipulation",
            disabled ? "cursor-not-allowed" : "cursor-crosshair",
          )}
        >
          {markers.map((marker, index) => {
            const isDraggingThis = dragState?.index === index && dragState.moved;
            const posX = isDraggingThis ? dragState!.x : marker.x;
            const posY = isDraggingThis ? dragState!.y : marker.y;
            const cx = posX * 100;
            const cy = posY * 100;
            const number = numbers[index];
            const color = marker.type === "orifice" ? ORIFICE_COLOR : HORN_COLOR;

            return (
              <g
                key={index}
                onPointerDown={(e) => handleMarkerPointerDown(index, e)}
                onPointerMove={handleMarkerPointerMove}
                onPointerUp={handleMarkerPointerUp}
                onPointerCancel={handleMarkerPointerCancel}
                className={cn(
                  disabled ? undefined : "cursor-grab",
                  isDraggingThis && "cursor-grabbing",
                )}
                opacity={isDraggingThis ? 0.85 : 1}
              >
                {/* Generous invisible hit target: a bare stroke/thin lines are
                    too small a target (esp. on touch), and fill="none"
                    shapes don't hit-test on their interior at all. */}
                <circle cx={cx} cy={cy} r={4.5} fill="transparent" />
                {marker.type === "orifice" ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={2.4}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.1}
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="none"
                  />
                ) : (
                  <>
                    <line
                      x1={cx - 1.9}
                      y1={cy - 1.9}
                      x2={cx + 1.9}
                      y2={cy + 1.9}
                      stroke={color}
                      strokeWidth={1.3}
                      vectorEffect="non-scaling-stroke"
                      pointerEvents="none"
                    />
                    <line
                      x1={cx - 1.9}
                      y1={cy + 1.9}
                      x2={cx + 1.9}
                      y2={cy - 1.9}
                      stroke={color}
                      strokeWidth={1.3}
                      vectorEffect="non-scaling-stroke"
                      pointerEvents="none"
                    />
                  </>
                )}
                <text
                  x={cx + 2.8}
                  y={cy - 2.2}
                  fontSize={3}
                  fill={color}
                  stroke="white"
                  strokeWidth={0.4}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {number}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function TypeButton({
  label,
  count,
  active,
  disabled,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-lg border-2 px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        active
          ? "border-blue-600 bg-blue-50 text-blue-700"
          : "border-border bg-white text-foreground hover:bg-muted",
      )}
    >
      {label} <span className="ml-1 text-xs text-muted-foreground">{count}</span>
    </button>
  );
}
