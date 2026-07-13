import { OrificeMarker } from "@/components/exercises/OrificeMarker";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type OrificeBlockProps = {
  title?: string;
  imageId: string;
  instructions?: string;
};

/**
 * Maps a block's `imageId` to the actual static asset used by OrificeMarker.
 * Extend this as more exercise images are added under public/exercises/teeth/.
 */
const IMAGE_REGISTRY: Record<string, { url: string; version: string; label: string }> = {
  mx6_occlusal: {
    url: "/exercises/teeth/mx6_occlusal.jpg",
    version: "MX6_occlusal_v1",
    label: "상악 제1대구치(6번) 교합면",
  },
};

export function OrificeBlock({ title, imageId, instructions }: OrificeBlockProps) {
  const image = IMAGE_REGISTRY[imageId];

  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-3">
        {instructions && <p className="text-sm text-muted-foreground">{instructions}</p>}
        {image ? (
          <OrificeMarker imageUrl={image.url} imageVersion={image.version} toothLabel={image.label} />
        ) : (
          <EmptyState title={`Image not found: ${imageId}`} className="py-6" />
        )}
      </CardContent>
    </Card>
  );
}
