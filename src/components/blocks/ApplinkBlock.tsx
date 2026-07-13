import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ApplinkBlockProps = {
  title?: string;
  description?: string;
  deepLinkUrl: string;
  buttonLabel?: string;
};

export function ApplinkBlock({ title, description, deepLinkUrl, buttonLabel }: ApplinkBlockProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-3">
        {description && (
          <p className="whitespace-pre-line text-sm text-muted-foreground">{description}</p>
        )}
        <Button
          nativeButton={false}
          render={<a href={deepLinkUrl} target="_blank" rel="noopener noreferrer" />}
          className="w-fit"
        >
          {buttonLabel ?? "앱에서 실습 열기"}
          <ExternalLink className="size-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}
