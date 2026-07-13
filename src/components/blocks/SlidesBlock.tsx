import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SlidesBlockProps = {
  title?: string;
  /** Embeddable URL (e.g. Google Slides/PDF embed link). */
  url: string;
  caption?: string;
};

export function SlidesBlock({ title, url, caption }: SlidesBlockProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted">
          <iframe src={url} title={title ?? "Slides"} allowFullScreen className="h-full w-full border-0" />
        </div>
        {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
      </CardContent>
    </Card>
  );
}
