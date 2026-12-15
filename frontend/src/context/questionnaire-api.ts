import axios from "axios";
import { getConfig } from "./config";
import type {
  StartResponseResult,
  ResponseStatus,
  Questionnaire,
} from "./types";

const questionnaireApi = () => {
  const { base_url, api_key } = getConfig().questionnaire_module;
  return axios.create({
    baseURL: base_url,
    headers: { "X-API-Key": api_key },
  });
};

export const startResponse = async (
  questionnaire_id: string,
  data: {
    participant_pseudonym: string;
    session_ref: string;
    group_ref: string;
    language: string;
    occasion: string;
    version?: string;
  },
): Promise<StartResponseResult> => {
  const res = await questionnaireApi().post(
    `/responses/${questionnaire_id}`,
    data,
  );
  return res.data;
};

export const getResponseStatus = async (
  response_id: string,
): Promise<ResponseStatus> => {
  const res = await questionnaireApi().get(`/responses/${response_id}`);
  return res.data;
};

export const getQuestionnaires = async (): Promise<Questionnaire[]> => {
  const res = await questionnaireApi().get("/questionnaires");
  return res.data.questionnaires;
};
