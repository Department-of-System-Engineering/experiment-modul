import axios from "axios";
import { getConfig } from "./config";
import type { StartDemographicsResult, DemographicsStatus } from "./types";

const participantApi = () => {
  const { base_url, api_key } = getConfig().participant_module;
  return axios.create({
    baseURL: base_url,
    headers: { "X-API-Key": api_key },
  });
};

export const startDemographics = async (data: {
  participant_pseudonym: string;
  session_ref: string;
  group_ref: string;
  language: string;
}): Promise<StartDemographicsResult> => {
  const res = await participantApi().post("/demographics", data);
  return res.data;
};

export const getDemographicsStatus = async (
  demographics_id: string,
): Promise<DemographicsStatus> => {
  const res = await participantApi().get(`/demographics/${demographics_id}`);
  return res.data;
};
