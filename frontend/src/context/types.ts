export type ExperimentQuestionnaire = {
  experiment_id?: string;
  questionnaire_id: string;
  version: string;
  occasion: "pre" | "post" | "between_cycles";
  position: number;
};

export type Experiment = {
  id: string;
  name: string;
  ethics_approval_number: string;
  information_text: string | null;
  created_at: string;
  deleted_at: string | null;
  questionnaires: ExperimentQuestionnaire[];
};

export type SessionResponse = {
  session_id: string;
  questionnaire_id: string;
  response_id: string;
};

export type Session = {
  id: string;
  experiment_id: string;
  experiment_name: string;
  participant_pseudonym: string;
  language: "hu" | "en";
  paper_consent_confirmed_at: string | null;
  demographics_id: string | null;
  status: "in_progress" | "completed";
  started_at: string;
  ended_at: string | null;
  responses: SessionResponse[];
};

export type StartResponseResult = {
  response_id: string;
  status: string;
  display_url: string;
};

export type ResponseStatus = {
  response_id: string;
  status: "in_progress" | "completed" | "aborted";
  started_at: string;
  ended_at: string | null;
};

export type QuestionnaireVersion = {
  version: string;
  languages: string[];
};

export type Questionnaire = {
  id: string;
  name: Record<string, string>;
  versions: QuestionnaireVersion[];
};

export type StartDemographicsResult = {
  demographics_id: string;
  status: string;
  display_url: string;
};

export type DemographicsStatus = {
  demographics_id: string;
  status: "in_progress" | "completed";
};

export type SelectedQuestionnaire = {
  questionnaire: Questionnaire;
  occasion: "pre" | "post" | "between_cycles";
};
