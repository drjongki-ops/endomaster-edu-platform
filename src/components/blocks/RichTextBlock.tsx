import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type RichTextBlockProps = {
  title?: string;
  /** Plain text with line breaks preserved. Markdown/HTML rendering can be added later if needed. */
  body: string;
};

export function RichTextBlock({ title, body }: RichTextBlockProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <p className="whitespace-pre-line text-sm text-foreground">{body}</p>
      </CardContent>
    </Card>
  );
}
