import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type VideoBlockProps = {
  title?: string;
  url: string;
  caption?: string;
};

const VIDEO_FILE_EXTENSIONS = [".mp4", ".webm", ".ogg"];

function isDirectVideoFile(url: string) {
  return VIDEO_FILE_EXTENSIONS.some((ext) => url.toLowerCase().endsWith(ext));
}

export function VideoBlock({ title, url, caption }: VideoBlockProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
          {isDirectVideoFile(url) ? (
            <video controls src={url} className="h-full w-full" />
          ) : (
            <iframe
              src={url}
              title={title ?? "Video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>
        {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
      </CardContent>
    </Card>
  );
}
