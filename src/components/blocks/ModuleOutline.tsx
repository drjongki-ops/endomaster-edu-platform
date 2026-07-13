import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { ModuleSection } from "@/types/content-blocks";
import { ModuleBlocks } from "@/components/blocks/ModuleBlocks";

type ModuleOutlineProps = {
  sections: ModuleSection[];
};

/** Renders a module's top-level outline as an accordion — one section open at a time. */
export function ModuleOutline({ sections }: ModuleOutlineProps) {
  return (
    <Accordion defaultValue={sections[0] ? [sections[0].id] : []}>
      {sections.map((section) => (
        <AccordionItem key={section.id} value={section.id}>
          <AccordionTrigger className="text-base font-semibold">
            {section.title}
          </AccordionTrigger>
          <AccordionContent>
            <ModuleBlocks blocks={section.blocks} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
