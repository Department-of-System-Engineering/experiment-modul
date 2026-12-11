import type { Questionnaire } from "./questionnaire-api";

export type SelectedQuestionnaire = {
  questionnaire: Questionnaire;
  occasion: "pre" | "post" | "between_cycles";
};
