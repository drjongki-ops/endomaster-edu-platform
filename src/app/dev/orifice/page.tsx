"use client";

import { useState } from "react";

import { OrificeMarker, type Marker } from "@/components/exercises/OrificeMarker";

// Internal dev-only demo page for the OrificeMarker component. Not linked
// from any nav, no auth guard — swap imageUrl/imageVersion/toothLabel to
// try it against a different tooth image.
export default function OrificeDevPage() {
  const [markers, setMarkers] = useState<Marker[]>([]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">OrificeMarker Demo</h1>
        <p className="text-sm text-muted-foreground">
          Click the image to place a marker (근관입구 O / 치수각 X), click a marker to
          remove it. Resize the window to check markers stay anchored.
        </p>
      </div>

      <OrificeMarker
        imageUrl="/exercises/teeth/mx6_occlusal.jpg"
        imageVersion="MX6_occlusal_v1"
        toothLabel="상악 제1대구치(6번) 교합면"
        onChange={setMarkers}
      />

      <div>
        <p className="mb-1 text-sm font-medium text-foreground">onChange output</p>
        <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/30 p-3 text-xs text-foreground">
          {JSON.stringify(markers, null, 2)}
        </pre>
      </div>
    </div>
  );
}
