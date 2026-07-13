export type ContentBlock =
  | { type: "richtext"; id: string; title?: string; body: string }
  | { type: "video"; id: string; title?: string; url: string; caption?: string }
  | { type: "slides"; id: string; title?: string; url: string; caption?: string }
  | { type: "orifice"; id: string; title?: string; imageId: string; instructions?: string }
  | {
      type: "applink";
      id: string;
      title?: string;
      /** Explains the in-app practice steps before the deep link button. */
      description?: string;
      /** https URL (universal link) into the Dental EndoMaster app. */
      deepLinkUrl: string;
      buttonLabel?: string;
    };

export type ContentBlockType = ContentBlock["type"];

/** A titled group of blocks (e.g. "형태학 개요"). A module's content is an ordered ModuleSection[]. */
export type ModuleSection = {
  id: string;
  title: string;
  blocks: ContentBlock[];
};
