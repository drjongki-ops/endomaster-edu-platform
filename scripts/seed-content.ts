/**
 * Seeds the demo course content around 11 tooth-type modules (anatomy),
 * replacing the earlier "treatment stage" module set. Idempotent and
 * self-migrating:
 *
 *  - Creates/updates the 11 tooth-type modules (matched by title).
 *  - If the old 6 treatment-stage modules are found, relinks whatever
 *    assignment was attached to the old "Access Cavity Preparation" module
 *    onto the new "Maxillary 1st Molar" module (preserving that assignment's
 *    id/title/rubric), then deletes the old modules.
 *  - Ensures every one of the 11 tooth-type modules has exactly one
 *    assignment (creating one for the 10 that don't have one yet) and that
 *    every assignment has the standard 7 rubric criteria.
 *
 * Requires instructor@demo.com to already exist — run `npm run seed` first.
 *
 * Usage: npm run seed:content
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "../src/types/database";
import { TOOTH_TYPES, type ToothType } from "../src/lib/tooth-type";

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Copy .env.local.example to .env.local and fill in your Supabase project's values first.",
  );
  process.exit(1);
}

const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const COURSE_TITLE = "Endodontic Fundamentals with Dental EndoMaster";
const COURSE_DESCRIPTION =
  "A foundational course pairing core endodontic theory with hands-on practice inside the Dental EndoMaster app, organized by tooth type from maxillary anterior through mandibular posterior and special anatomy.";

const OLD_MODULE_TITLES = [
  "Access Cavity Preparation",
  "Canal Orifice Finding",
  "Working Length Determination",
  "Glide Path and Canal Shaping",
  "Irrigation and Obturation",
  "Integrated Endodontic Case Simulation",
];
const OLD_ACCESS_CAVITY_MODULE_TITLE = "Access Cavity Preparation";
const RELINK_TARGET_TOOTH_CODE = "max_1st_molar";

function appPractice(toothLabel: string) {
  return [
    `Dental EndoMaster 앱에서 ${toothLabel} case를 수행한다.`,
    "최종 access cavity 화면을 캡처한다.",
    "Canal orifice detection 결과를 제출한다.",
  ].join("\n");
}

function bodySections(overview: string, orifice: string, design: string) {
  return [
    "Anatomy Overview",
    overview,
    "",
    "Canal Orifice Pattern",
    orifice,
    "",
    "Access Cavity Design Point",
    design,
  ].join("\n");
}

type ModuleContent = {
  learning_objectives: string;
  content_body: string;
  app_practice_instruction: string;
};

const MODULE_CONTENT: Record<string, ModuleContent> = {
  max_incisor: {
    learning_objectives: [
      "상악 절치의 일반적인 근관 수와 Vertucci Type I 패턴을 이해한다.",
      "Cingulum을 기준으로 한 삼각형 access cavity outline을 설계한다.",
      "단일 canal orifice의 위치와 straight-line access 확보 방법을 설명한다.",
      "순측/설측 방향의 과도한 삭제와 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "상악 절치(중절치/측절치)는 대부분 단일 치근에 단일 근관을 가진다(Vertucci Type I, 발생 빈도 99% 이상). 치근은 순설측으로 납작한 원추형이며, 치관부에서는 삼각형, 근단부로 갈수록 난원형 단면을 보인다. 드물게 측절치에서 dens invaginatus(치내치)와 같은 발생 이상이 나타날 수 있어 술 전 방사선 사진으로 확인이 필요하다.",
      "Orifice는 치관 중심부, cingulum 바로 아래에 단일 개구로 존재한다. 근관은 순설 방향으로 넓고 근원심 방향으로 좁은 타원형 단면을 유지하며 치근단까지 이어진다.",
      "Access cavity는 설측면(cingulum 상방)에서 시작하여 삼각형 형태로 설계하며, 삼각형의 꼭짓점은 cingulum 방향, 기저부는 절단연에 가깝게 위치한다. 지나치게 절단연 쪽으로 확장하면 순측 법랑질 천공 위험이 있고, 지나치게 치경부 쪽으로 확장하면 설측 치경부 천공 위험이 있다. 치수강이 좁아진 고령 환자에서는 특히 신중한 위치 설정이 필요하다.",
    ),
    app_practice_instruction: appPractice("Maxillary Incisor"),
  },
  max_canine: {
    learning_objectives: [
      "상악 견치가 구강 내 최장 치아이며 대부분 단일 근관(Type I)을 가짐을 이해한다.",
      "절단-치경 방향으로 긴 타원형 access cavity outline을 설계한다.",
      "긴 치근 길이에서 straight-line access 확보의 의미를 설명한다.",
      "원심 순측 벽의 과도한 삭제와 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "상악 견치는 구강 내에서 가장 긴 치아로, 단일 치근에 단일 근관(Vertucci Type I)을 갖는 경우가 사실상 대부분이다. 치근 단면은 순설측으로 넓은 타원형이며, 근단으로 갈수록 점차 가늘어진다. 치아 길이가 길어 근관 전체 길이에 걸친 만곡(특히 근단 1/3)이 흔히 관찰된다.",
      "Orifice는 치관 중앙, 절단연에서 순측으로 약간 치우친 위치에 단일 개구로 나타난다. 근관은 근단까지 비교적 넓은 내경을 유지한다.",
      "Access cavity는 설측면에 근원심으로 좁고 절단-치경 방향으로 긴 타원형으로 설계한다. 치아 길이가 길기 때문에 근단부 만곡까지 고려한 straight-line access 확보가 어려울 수 있으며, 원심 순측 벽의 과도한 삭제는 천공으로 이어질 수 있다.",
    ),
    app_practice_instruction: appPractice("Maxillary Canine"),
  },
  max_premolar: {
    learning_objectives: [
      "상악 소구치의 치근/근관 수 변이(1~3개)와 호발 패턴을 이해한다.",
      "중심와 기준의 협설 방향 access cavity outline을 설계한다.",
      "협측/구개측 두 orifice를 모두 확인하는 straight-line access의 의미를 설명한다.",
      "근심 치근 함몰부에서의 과도한 삭제와 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "상악 소구치는 제1소구치와 제2소구치 간 해부학적 차이가 크다. 제1소구치는 협설 2치근(협측+구개측)에 2개의 근관을 갖는 경우(Vertucci Type IV)가 흔하며(약 60~75%), 드물게 3치근-3근관 변이도 보고된다. 제2소구치는 단일 치근에 단일 근관(Type I)이 가장 흔하지만(약 50~75%), 근단부에서 2개 근관으로 분지되거나 재합류하는 변이도 관찰된다.",
      "Orifice는 협설 방향으로 배열되며, 2근관인 경우 협측/구개측(또는 협측/설측) 2개의 개구가 중심구(central groove)를 따라 근원심으로 나란히 위치한다. 단일 근관인 경우 치관 중앙에 타원형 단일 개구가 나타난다.",
      "Access cavity는 교합면 중심와를 기준으로 협설로 넓고 근원심으로 좁은 타원형으로 설계한다. 협측 근관을 찾은 후 구개측(설측) 두 번째 근관을 놓치지 않도록 교합면 협설 폭 전체를 확인해야 하며, 제1소구치의 근심면 치근 함몰부(concavity)는 strip perforation 위험이 높은 부위로 특히 주의가 필요하다.",
    ),
    app_practice_instruction: appPractice("Maxillary Premolar"),
  },
  max_1st_molar: {
    learning_objectives: [
      "상악 제1대구치의 3치근-4근관(MB1, MB2, DB, P) 표준 구조를 이해한다.",
      "마름모꼴/사다리꼴 access cavity outline을 설계한다.",
      "MB2를 포함한 4개 orifice에 대한 straight-line access의 의미를 설명한다.",
      "Furcation 방향 과도한 삭제와 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: [
      "MB Canal Classification (Weine)",
      "- Type I (P shape): 26.5%",
      "- Type II (Y shape): 20.4%",
      "- Type III (H shape): 34.7%",
      "- Type IV (A or R shape): 12.2%",
      "- Complex shape: 6.1%",
      "",
      "MB2 Detection Rate (Literature)",
      "- Cleghorn et al. (2006, JOE) 메타분석: 34개 연구, 8,399개 상악 제1대구치 — Canal 기준 Multiple 57% / Single 43%, Apical foramen 기준 Multiple 38% / Single 62%",
      "- JH Lee et al. (2011, OOOOE): CBCT 458치아 기준 two canals 71.8%",
      "",
      "DB Canal (원심협측근관)",
      "S-curve 형태를 보이는 경우가 많아 근관장 측정 시 reference point 설정이 어려운 근관이다.",
      "",
      "Palatal Canal (구개측근관)",
      "근단부에서 급격히 휘어지는 acute apical curve에 주의해야 하며, 단면상 시계추 모양의 넓은 근관 형태가 관찰되기도 한다.",
      "",
      "MB2 찾기 실전 팁",
      "- 치아를 확실히 격리하여 시야와 조작 공간을 확보한다.",
      "- 21mm 파일을 사용해 짧은 작업 공간에서도 조작성을 확보한다.",
      "- 발치 치아로 orifice 위치 파악, dentin shelf 제거, 파일 진입 방향을 사전에 연습한다.",
      "- 3D model을 활용한 반복 훈련으로 MB2 탐색 감각을 익힌다.",
      "",
      "출처: Endodontics_Learn_from_failure (Lee Jongki, 2019)",
    ].join("\n"),
    app_practice_instruction: appPractice("Maxillary 1st Molar"),
  },
  max_2nd_molar: {
    learning_objectives: [
      "상악 제2대구치의 치근 융합 경향과 제1대구치와의 해부학적 차이를 이해한다.",
      "압축된 형태의 access cavity outline을 설계한다.",
      "근접한 3개 orifice에 대한 straight-line access의 의미를 설명한다.",
      "얕은 furcation으로 인한 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "상악 제2대구치는 제1대구치와 유사한 3치근 구조를 가지지만 치근이 더 근접하거나 융합되는 경향이 있으며, MB2의 발현 빈도는 제1대구치보다 낮다(약 30~40%). 치근 융합이 심한 경우 C자형 유사 형태를 보이기도 한다.",
      "Orifice 배열은 제1대구치와 유사한 삼각형 패턴을 보이나, 치근 융합으로 인해 세 orifice 간 거리가 더 가깝고 압축된 형태로 나타나는 경우가 많다.",
      "치근이 근접/융합되어 있어 치수강 바닥에서 furcation까지의 거리가 짧은 경우가 많으므로 furcation perforation에 더욱 주의해야 한다. Access cavity outline은 제1대구치보다 다소 좁고 압축된 사다리꼴로 설계하며, 치근 융합이 의심되는 경우 술 전 방사선 사진으로 치근 형태를 반드시 확인한다.",
    ),
    app_practice_instruction: appPractice("Maxillary 2nd Molar"),
  },
  mand_incisor: {
    learning_objectives: [
      "하악 절치의 좁은 치근 형태와 순설 2근관(Type III) 호발 경향을 이해한다.",
      "절단-치경 방향으로 연장된 좁은 타원형 access cavity outline을 설계한다.",
      "순측/설측 두 orifice를 모두 확인하는 straight-line access의 의미를 설명한다.",
      "근원심 방향 과도한 삭제와 얇은 치아벽의 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "하악 절치는 근원심으로 매우 좁은 리본 형태의 치근을 가지며, 단일 치근이지만 순설 2개의 근관(Vertucci Type III)을 갖는 빈도가 40% 이상으로 높아 임상적으로 가장 근관을 놓치기 쉬운 치아 중 하나다.",
      "순측 orifice는 비교적 찾기 쉬우나, 설측 orifice는 크기가 작고 순측 orifice에 가려 발견이 어려운 경우가 많다. 두 orifice는 순설 방향으로 배열된다.",
      "Access cavity는 좁은 타원형으로 설계하되, 두 번째(설측) 근관 탐색을 위해 절단-치경 방향으로 약간 연장한다. 치아 자체가 근원심으로 매우 얇기 때문에 outline을 근원심으로 넓히면 즉시 천공으로 이어질 수 있어 각별한 주의가 필요하다.",
    ),
    app_practice_instruction: appPractice("Mandibular Incisor"),
  },
  mand_canine: {
    learning_objectives: [
      "하악 견치의 단일 근관(Type I) 표준 패턴과 2근관 변이 가능성을 이해한다.",
      "절단-치경 방향의 타원형 access cavity outline을 설계한다.",
      "잠재적 2번째 근관에 대한 straight-line access의 의미를 설명한다.",
      "불필요한 순설 방향 확장과 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "하악 견치는 대부분 단일 치근에 단일 근관(Type I)을 가지나, 일부에서 순설 2근관 또는 드물게 2치근으로 분리되는 변이가 나타난다. 상악 견치와 마찬가지로 치아 길이가 길다.",
      "Orifice는 치관 중앙에 단일 개구로 나타나는 것이 일반적이나, 근관이 근단부에서 갑자기 좁아지거나 방사선 사진상 치주인대강이 두 줄로 보이는 경우 2근관을 의심해야 한다.",
      "Access cavity는 설측면에 절단-치경 방향으로 긴 타원형으로 설계한다. 술 전 방사선 사진에서 2근관 가능성을 반드시 평가하고, 발견 시 순설 방향으로 outline을 확장하되 과도한 확장은 피한다.",
    ),
    app_practice_instruction: appPractice("Mandibular Canine"),
  },
  mand_premolar: {
    learning_objectives: [
      "하악 소구치, 특히 제1소구치의 다양한 근관 변이(중간/근단 분지)를 이해한다.",
      "치관의 설측 경사를 반영한 access cavity outline을 설계한다.",
      "중간부 분지 근관까지 고려한 straight-line access의 의미를 설명한다.",
      "치관 경사를 무시한 삭제로 인한 순측 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "하악 소구치, 특히 제1소구치는 근관계 변이가 매우 다양한 치아로 알려져 있다. Orifice에서는 단일 근관(Type I)으로 보이다가 근관 중간 또는 근단부에서 2개로 분지되는 경우(Type III, V)가 드물지 않다. 치관이 설측으로 기울어져 있어(lingual inclination) 임상적으로 접근 각도에 주의가 필요하다. 제2소구치는 상대적으로 단순하여 단일 근관이 대부분이다.",
      "Orifice는 치관 중앙에 단일 개구로 시작하는 경우가 많으나, 근관 중간부에서 협설로 분지될 수 있어 근관장 방사선 사진 및 근관 내 탐색을 통한 확인이 중요하다.",
      "치관의 설측 경사를 고려하여 bur 각도를 치관 장축이 아닌 치근 장축에 맞추어야 순측 천공을 피할 수 있다. Access cavity outline은 협설로 넓은 원형~타원형으로 설계하며, 근관 중간부 분지를 놓치지 않도록 근관 중하방까지 세심하게 탐색한다.",
    ),
    app_practice_instruction: appPractice("Mandibular Premolar"),
  },
  mand_1st_molar: {
    learning_objectives: [
      "하악 제1대구치의 근심 2근관(MB, ML)-원심 1~2근관 구조와 isthmus를 이해한다.",
      "사다리꼴 access cavity outline을 설계한다.",
      "근심 2개 orifice를 포함한 straight-line access의 의미를 설명한다.",
      "근심 치근 오목면의 strip perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "하악 제1대구치는 근심(mesial), 원심(distal) 2치근 구조가 전형적이며, 근심 치근은 협설 2근관(MB, ML)을 거의 항상 가지고 두 근관 사이에 isthmus(협부)가 흔히 존재한다(Vertucci Type IV 다수). 원심 치근은 단일 근관이 흔하지만 협설 2근관(DB, DL)으로 분리되는 경우도 상당수 보고된다.",
      "Orifice는 사다리꼴 배열을 이루며, 근심 2개(MB, ML)는 근심변연융선 부근에 가깝게 위치하고, 원심은 단일 근관인 경우 치아 중앙에, 2근관인 경우 협설로 배열된다.",
      "Access cavity outline은 사다리꼴로 설계하며, 근심 치근의 협측 오목면(concavity)은 strip perforation의 대표적 호발 부위이므로 근심벽 삭제 시 각별한 주의가 필요하다. 치수강 바닥(furcation) 방향 과도한 삭제 또한 천공 위험이 크다.",
    ),
    app_practice_instruction: appPractice("Mandibular 1st Molar"),
  },
  mand_2nd_molar: {
    learning_objectives: [
      "하악 제2대구치의 치근 융합 경향과 C자형 근관 발현 가능성을 이해한다.",
      "압축된 사다리꼴 access cavity outline을 설계한다.",
      "근접한 orifice들에 대한 straight-line access의 의미를 설명한다.",
      "융합된 치근에서의 furcation perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "하악 제2대구치는 제1대구치와 유사한 근원심 2치근 구조를 가지나 치근이 더 근접하거나 융합되는 경향이 강하며, 근관 수는 제1대구치와 유사하게 3개(MB, ML, D)가 흔하다. 치근이 융합되는 경우 C자형 근관 형태로 나타나는 비율이 비교적 높은 치아로 알려져 있다(세부 내용은 Special Anatomy 모듈 참고).",
      "Orifice 배열은 제1대구치와 유사한 사다리꼴을 보이나 치근 융합 정도에 따라 orifice 간 거리가 더 가깝게 압축되어 나타날 수 있다.",
      "치근 융합이 의심되는 경우 술 전 방사선 사진에서 치근 형태를 반드시 확인하고, 필요 시 access cavity outline을 제1대구치보다 좁고 압축된 형태로 조정한다. Furcation까지의 거리가 짧을 수 있어 치수강 바닥 삭제 시 특히 주의한다.",
    ),
    app_practice_instruction: appPractice("Mandibular 2nd Molar"),
  },
  special_type: {
    learning_objectives: [
      "C-shaped canal의 정의와 하악 제2대구치에서의 호발 경향을 이해한다.",
      "연속된 C자형 근관 라인을 고려한 확장형 access cavity outline을 설계한다.",
      "개별 orifice가 아닌 C자형 구조 전체에 대한 접근 전략의 의미를 설명한다.",
      "얇은 isthmus 부위에서의 과도한 삭제와 perforation risk를 구분한다.",
    ].join("\n"),
    content_body: bodySections(
      "C-shaped canal은 치근이 협측 또는 설측에서 리본 형태로 융합되면서 근관계가 단면상 알파벳 'C' 형태의 연속된 구조로 나타나는 변이로, 하악 제2대구치에서 특히 호발하는 것으로 보고되어 있다(인구집단에 따라 발생 빈도 차이가 크며 일부 동아시아 인구에서 30% 이상 보고). Melton 분류(Category I~III) 등으로 근관 형태를 구분하며, 근관이 완전히 분리된 형태부터 완전히 연속된 리본 형태까지 다양하게 나타난다.",
      "개별 orifice가 명확히 구분되기보다 협측 또는 설측을 따라 길게 이어진 홈(groove) 또는 리본 형태의 연속된 orifice로 나타나는 경우가 많다. 치수강 바닥에서 개별 근관 입구를 찾기보다 연속된 C자형 라인을 따라 탐색하는 접근이 필요하다.",
      "표준 치아와 달리 개별 orifice 지점만을 연결하는 access가 아니라 C자형 근관 라인 전체를 따라가는 확장된 outline 설계가 필요할 수 있다. Isthmus 부위는 치질이 매우 얇아 천공 위험이 특히 높으며, 근관 세정 및 성형 시에도 fin/web 형태의 복잡한 단면으로 인해 불완전한 세척이 발생하기 쉽다. 이 치아는 일반적인 access cavity 접근법을 그대로 적용하기보다 치근 융합 형태를 방사선 사진과 CBCT 등으로 사전에 파악한 뒤 접근 전략을 조정해야 한다.",
    ),
    app_practice_instruction: appPractice("Special Anatomy (C-shaped Canal)"),
  },
};

const RUBRIC_TEMPLATE: {
  criterion_name: string;
  description: string;
  max_score: number;
  order_index: number;
}[] = [
  {
    criterion_name: "Outline form",
    description: "Access cavity outline이 치아 해부학적 구조에 맞게 적절히 설계되었는가",
    max_score: 10,
    order_index: 1,
  },
  {
    criterion_name: "Roof removal",
    description: "Pulp chamber roof가 완전히 제거되었는가",
    max_score: 10,
    order_index: 2,
  },
  {
    criterion_name: "Canal orifice detection",
    description: "모든 canal orifice가 정확히 탐지되었는가",
    max_score: 20,
    order_index: 3,
  },
  {
    criterion_name: "Straight-line access",
    description: "Canal에 대한 straight-line access가 확보되었는가",
    max_score: 15,
    order_index: 4,
  },
  {
    criterion_name: "Excessive dentin removal",
    description: "불필요한 치질 삭제 없이 시술되었는가",
    max_score: 15,
    order_index: 5,
  },
  {
    criterion_name: "Perforation risk",
    description: "Perforation 위험 요소를 적절히 회피하였는가",
    max_score: 15,
    order_index: 6,
  },
  {
    criterion_name: "Procedure sequence",
    description: "술식 순서를 올바르게 준수하였는가",
    max_score: 15,
    order_index: 7,
  },
];

async function ensureCourse(instructorId: string): Promise<string> {
  const { data: existing } = await supabase
    .from("courses")
    .select("id")
    .eq("title", COURSE_TITLE)
    .maybeSingle();

  if (existing) {
    console.log(`Course already exists: ${COURSE_TITLE}`);
    return existing.id;
  }

  const { data: inserted, error } = await supabase
    .from("courses")
    .insert({ title: COURSE_TITLE, description: COURSE_DESCRIPTION, created_by: instructorId })
    .select("id")
    .single();
  if (error) throw error;
  console.log(`Created course: ${COURSE_TITLE}`);
  return inserted.id;
}

async function ensureModules(courseId: string): Promise<Map<string, string>> {
  const idByCode = new Map<string, string>();

  for (const tooth of TOOTH_TYPES) {
    const content = MODULE_CONTENT[tooth.code];
    const { data: existing } = await supabase
      .from("modules")
      .select("id")
      .eq("course_id", courseId)
      .eq("title", tooth.label)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("modules")
        .update({
          tooth_type: tooth.code,
          order_index: tooth.orderIndex,
          learning_objectives: content.learning_objectives,
          content_body: content.content_body,
          app_practice_instruction: content.app_practice_instruction,
        })
        .eq("id", existing.id);
      if (error) throw error;
      idByCode.set(tooth.code, existing.id);
      console.log(`Updated module: ${tooth.label}`);
    } else {
      const { data: inserted, error } = await supabase
        .from("modules")
        .insert({
          course_id: courseId,
          title: tooth.label,
          tooth_type: tooth.code,
          order_index: tooth.orderIndex,
          learning_objectives: content.learning_objectives,
          content_body: content.content_body,
          app_practice_instruction: content.app_practice_instruction,
        })
        .select("id")
        .single();
      if (error) throw error;
      idByCode.set(tooth.code, inserted.id);
      console.log(`Created module: ${tooth.label}`);
    }
  }

  return idByCode;
}

async function migrateLegacyModules(courseId: string, maxFirstMolarModuleId: string) {
  const { data: oldModules } = await supabase
    .from("modules")
    .select("id, title")
    .eq("course_id", courseId)
    .in("title", OLD_MODULE_TITLES);

  if (!oldModules || oldModules.length === 0) {
    console.log("No legacy treatment-stage modules found — nothing to migrate.");
    return;
  }

  const oldAccessCavity = oldModules.find((m) => m.title === OLD_ACCESS_CAVITY_MODULE_TITLE);
  if (oldAccessCavity) {
    const { data: relinked, error } = await supabase
      .from("assignments")
      .update({ module_id: maxFirstMolarModuleId })
      .eq("module_id", oldAccessCavity.id)
      .select("id");
    if (error) throw error;
    if (relinked && relinked.length > 0) {
      console.log(`Relinked ${relinked.length} legacy assignment(s) to Maxillary 1st Molar`);
    }
  }

  const oldIds = oldModules.map((m) => m.id);
  const { error: deleteError } = await supabase.from("modules").delete().in("id", oldIds);
  if (deleteError) throw deleteError;
  console.log(`Deleted ${oldIds.length} legacy treatment-stage module(s): ${oldModules.map((m) => m.title).join(", ")}`);
}

async function ensureAssignment(tooth: ToothType, moduleId: string): Promise<string> {
  const { data: existing } = await supabase
    .from("assignments")
    .select("id")
    .eq("module_id", moduleId)
    .maybeSingle();

  if (existing) {
    console.log(`Assignment already exists for ${tooth.label}`);
    return existing.id;
  }

  const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data: inserted, error } = await supabase
    .from("assignments")
    .insert({
      module_id: moduleId,
      title: `${tooth.label} Access Cavity & Canal Orifice Detection`,
      instructions: MODULE_CONTENT[tooth.code].app_practice_instruction,
      related_app_case_id: tooth.code,
      due_date: dueDate,
    })
    .select("id")
    .single();
  if (error) throw error;
  console.log(`Created assignment for ${tooth.label}`);
  return inserted.id;
}

async function ensureRubric(assignmentId: string, label: string) {
  const { data: existing, error } = await supabase
    .from("rubric_criteria")
    .select("id")
    .eq("assignment_id", assignmentId);
  if (error) throw error;

  if (existing && existing.length > 0) {
    console.log(`Rubric already exists for ${label}`);
    return;
  }

  const { error: insertError } = await supabase
    .from("rubric_criteria")
    .insert(RUBRIC_TEMPLATE.map((r) => ({ ...r, assignment_id: assignmentId })));
  if (insertError) throw insertError;
  console.log(`Inserted 7 rubric criteria for ${label}`);
}

async function main() {
  const { data: instructor, error: instructorError } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", "instructor@demo.com")
    .maybeSingle();

  if (instructorError) throw instructorError;
  if (!instructor) {
    console.error("instructor@demo.com profile not found. Run `npm run seed` first.");
    process.exit(1);
  }

  const courseId = await ensureCourse(instructor.id);
  const moduleIdByCode = await ensureModules(courseId);

  await migrateLegacyModules(courseId, moduleIdByCode.get(RELINK_TARGET_TOOTH_CODE)!);

  for (const tooth of TOOTH_TYPES) {
    const moduleId = moduleIdByCode.get(tooth.code)!;
    const assignmentId = await ensureAssignment(tooth, moduleId);
    await ensureRubric(assignmentId, tooth.label);
  }

  console.log("\nTooth-type content seed complete.");
}

main().catch((error) => {
  console.error("Content seed failed:", error);
  process.exit(1);
});
