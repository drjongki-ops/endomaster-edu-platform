import type { ModuleSection } from "@/types/content-blocks";

/**
 * Example ModuleSection[] for the Maxillary 1st Molar module, used to
 * preview ModuleOutline on the real module page until modules.sections (see
 * supabase/migrations/0003_module_blocks.sql) is actually wired up to reads.
 *
 * Content is drawn from the real lecture material already used for this
 * module's content_body (Endodontics_Learn_from_failure, Lee Jongki, 2019),
 * just regrouped into topic sections instead of one long text block.
 */
export const MOCK_MAX_1ST_MOLAR_SECTIONS: ModuleSection[] = [
  {
    id: "section-anatomy-overview",
    title: "형태학 개요",
    blocks: [
      {
        type: "richtext",
        id: "block-anatomy-overview",
        body: "상악 제1대구치는 근심협측(MB), 원심협측(DB), 구개측(P) 3치근 구조가 전형적이며, 근심협측 치근에 두 번째 근관(MB2)이 존재하는 빈도가 매우 높아 임상적으로 4근관(MB1, MB2, DB, P)이 표준으로 간주됩니다.",
      },
    ],
  },
  {
    id: "section-canal-classification",
    title: "근관 구조 분류",
    blocks: [
      {
        type: "richtext",
        id: "block-mb-classification",
        title: "MB Canal Classification (Weine)",
        body: [
          "- Type I (P shape): 26.5%",
          "- Type II (Y shape): 20.4%",
          "- Type III (H shape): 34.7%",
          "- Type IV (A or R shape): 12.2%",
          "- Complex shape: 6.1%",
        ].join("\n"),
      },
      {
        type: "richtext",
        id: "block-mb2-detection-rate",
        title: "MB2 Detection Rate (Literature)",
        body: [
          "- Cleghorn et al. (2006, JOE) 메타분석: 34개 연구, 8,399개 상악 제1대구치 — Canal 기준 Multiple 57% / Single 43%, Apical foramen 기준 Multiple 38% / Single 62%",
          "- JH Lee et al. (2011, OOOOE): CBCT 458치아 기준 two canals 71.8%",
          "",
          "출처: Endodontics_Learn_from_failure (Lee Jongki, 2019)",
        ].join("\n"),
      },
    ],
  },
  {
    id: "section-access-design",
    title: "Access Cavity 설계 포인트",
    blocks: [
      {
        type: "richtext",
        id: "block-db-canal",
        title: "DB Canal (원심협측근관)",
        body: "S-curve 형태를 보이는 경우가 많아 근관장 측정 시 reference point 설정이 어려운 근관입니다.",
      },
      {
        type: "richtext",
        id: "block-palatal-canal",
        title: "Palatal Canal (구개측근관)",
        body: "근단부에서 급격히 휘어지는 acute apical curve에 주의해야 하며, 단면상 시계추 모양의 넓은 근관 형태가 관찰되기도 합니다.",
      },
    ],
  },
  {
    id: "section-interactive-practice",
    title: "인터랙티브 실습",
    blocks: [
      {
        type: "orifice",
        id: "block-orifice-mx6",
        title: "MB2 Orifice Marking Practice",
        imageId: "mx6_occlusal",
        instructions:
          "교합면 이미지에서 근관입구(O)와 치수각(X) 위치를 클릭해 표시하세요. MB2를 놓치지 않도록 주의하세요.",
      },
    ],
  },
  {
    id: "section-app-practice",
    title: "앱 실습 연동",
    blocks: [
      {
        type: "applink",
        id: "block-applink-mx6",
        title: "Dental EndoMaster 앱 실습",
        description: [
          "- 치아를 확실히 격리하여 시야와 조작 공간을 확보한다.",
          "- 21mm 파일을 사용해 짧은 작업 공간에서도 조작성을 확보한다.",
          "- 발치 치아로 orifice 위치 파악, dentin shelf 제거, 파일 진입 방향을 사전에 연습한다.",
          "- 3D model을 활용한 반복 훈련으로 MB2 탐색 감각을 익힌다.",
        ].join("\n"),
        // Placeholder — replace with the real Dental EndoMaster universal
        // link (and its case-id query param) once confirmed.
        deepLinkUrl: "https://app.dentalendomaster.example/case/max_1st_molar",
        buttonLabel: "앱에서 실습 열기",
      },
    ],
  },
];
