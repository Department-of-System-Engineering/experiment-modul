import { useState, useEffect } from "react";
import { getExperiments } from "../../../context/experiment-api";
import { getQuestionnaires } from "../../../context/questionnaire-api";
import ExperimentTableElement from "./ExperimentTableElement";
import type { Experiment, Questionnaire } from "../../../context/types";
import { useLanguage } from "../../../context/LanguageContext";

const ExperimentTable = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<Experiment[]>([]);
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);

  useEffect(() => {
    void getQuestionnaires()
      .then(setQuestionnaires)
      .catch(() => {});
  }, []);

  useEffect(() => {
    getExperiments()
      .then((response) => setData(response))
      .catch((err) => console.log(`Error: ${err}`));
  }, []);

  return (
    <table className="w-[100%] border-collapse text-[15px] min-w-[820px]">
      <thead>
        <tr className="text-left text-[#5B6470] text-[13px]">
          <th className="p-[14px_20px] font-medium border-b-[1px_solid_#D9DDE3]">
            {t("experimentName")}
          </th>
          <th className="p-[14px_20px] font-medium border-b-[1px_solid_#D9DDE3]">
            {t("ethicsNumber")}
          </th>
          <th className="p-[14px_20px] font-medium border-b-[1px_solid_#D9DDE3]">
            {t("questionnaires")}
          </th>
          <th className="p-[14px_20px] font-medium border-b-[1px_solid_#D9DDE3]">
            {t("created")}
          </th>
          <th className="p-[14px_20px] font-medium border-b-[1px_solid_#D9DDE3] text-right">
            {t("actions")}
          </th>
        </tr>
      </thead>
      <tbody>
        {data?.map((experiment) => (
          <ExperimentTableElement
            key={experiment.id}
            experiment={experiment}
            questionnaires={questionnaires}
            onDelete={(id) =>
              setData((prev) => prev.filter((e) => e.id !== id))
            }
          />
        ))}
      </tbody>
    </table>
  );
};

export default ExperimentTable;
