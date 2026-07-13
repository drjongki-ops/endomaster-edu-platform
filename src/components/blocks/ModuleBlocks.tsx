import type { ContentBlock } from "@/types/content-blocks";
import { RichTextBlock } from "@/components/blocks/RichTextBlock";
import { VideoBlock } from "@/components/blocks/VideoBlock";
import { SlidesBlock } from "@/components/blocks/SlidesBlock";
import { OrificeBlock } from "@/components/blocks/OrificeBlock";
import { ApplinkBlock } from "@/components/blocks/ApplinkBlock";

type ModuleBlocksProps = {
  blocks: ContentBlock[];
};

export function ModuleBlocks({ blocks }: ModuleBlocksProps) {
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block) => {
        switch (block.type) {
          case "richtext":
            return <RichTextBlock key={block.id} title={block.title} body={block.body} />;
          case "video":
            return (
              <VideoBlock key={block.id} title={block.title} url={block.url} caption={block.caption} />
            );
          case "slides":
            return (
              <SlidesBlock key={block.id} title={block.title} url={block.url} caption={block.caption} />
            );
          case "orifice":
            return (
              <OrificeBlock
                key={block.id}
                title={block.title}
                imageId={block.imageId}
                instructions={block.instructions}
              />
            );
          case "applink":
            return (
              <ApplinkBlock
                key={block.id}
                title={block.title}
                description={block.description}
                deepLinkUrl={block.deepLinkUrl}
                buttonLabel={block.buttonLabel}
              />
            );
          default: {
            // Unknown block type: warn and skip, don't crash the page.
            const unknown = block as { type: string; id?: string };
            console.warn(
              `ModuleBlocks: unknown block type "${unknown.type}"${unknown.id ? ` (id: ${unknown.id})` : ""}`,
            );
            return null;
          }
        }
      })}
    </div>
  );
}
