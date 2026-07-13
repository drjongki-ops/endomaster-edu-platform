export type ToothType = {
  code: string;
  label: string;
  orderIndex: number;
};

/**
 * Canonical tooth-type modules, in display/teaching order: maxillary
 * anterior -> posterior, then mandibular anterior -> posterior, then
 * special anatomy. Shared by the seed script (source of truth for what to
 * create) and the UI (badges, labels).
 */
export const TOOTH_TYPES: ToothType[] = [
  { code: "max_incisor", label: "Maxillary Incisor", orderIndex: 1 },
  { code: "max_canine", label: "Maxillary Canine", orderIndex: 2 },
  { code: "max_premolar", label: "Maxillary Premolar", orderIndex: 3 },
  { code: "max_1st_molar", label: "Maxillary 1st Molar", orderIndex: 4 },
  { code: "max_2nd_molar", label: "Maxillary 2nd Molar", orderIndex: 5 },
  { code: "mand_incisor", label: "Mandibular Incisor", orderIndex: 6 },
  { code: "mand_canine", label: "Mandibular Canine", orderIndex: 7 },
  { code: "mand_premolar", label: "Mandibular Premolar", orderIndex: 8 },
  { code: "mand_1st_molar", label: "Mandibular 1st Molar", orderIndex: 9 },
  { code: "mand_2nd_molar", label: "Mandibular 2nd Molar", orderIndex: 10 },
  {
    code: "special_type",
    label: "Special Anatomy - C-shaped Canal & Variations",
    orderIndex: 11,
  },
];

export const TOOTH_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  TOOTH_TYPES.map((t) => [t.code, t.label]),
);
