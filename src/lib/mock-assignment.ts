/**
 * Placeholder assignment shown on /assignments and the submit page when
 * Supabase isn't configured, so the submission UI (including file upload)
 * stays demoable without a backend. Mirrors the seeded Access Cavity
 * Preparation assignment (now linked to the Maxillary 1st Molar module) for
 * visual consistency.
 */
export const MOCK_ASSIGNMENT_ID = "mock-assignment";

export const MOCK_ASSIGNMENT = {
  id: MOCK_ASSIGNMENT_ID,
  title: "Access Cavity Preparation Submission",
  courseTitle: "Endodontic Fundamentals with Dental EndoMaster",
  moduleTitle: "Maxillary 1st Molar",
  toothType: "max_1st_molar",
  instructions:
    "Dental EndoMaster 앱에서 완료한 상악 대구치 access cavity case의 최종 화면 캡처와 canal orifice detection 결과를 제출하세요.",
  relatedAppCaseId: "maxillary-molar-access-cavity-01",
  dueDate: null as string | null,
};

export const MOCK_RUBRIC_CRITERIA = [
  { id: "mock-1", criterion_name: "Outline form", max_score: 10 },
  { id: "mock-2", criterion_name: "Roof removal", max_score: 10 },
  { id: "mock-3", criterion_name: "Canal orifice detection", max_score: 20 },
  { id: "mock-4", criterion_name: "Straight-line access", max_score: 15 },
  { id: "mock-5", criterion_name: "Excessive dentin removal", max_score: 15 },
  { id: "mock-6", criterion_name: "Perforation risk", max_score: 15 },
  { id: "mock-7", criterion_name: "Procedure sequence", max_score: 15 },
];
