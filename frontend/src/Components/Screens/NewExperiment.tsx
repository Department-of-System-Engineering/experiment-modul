import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import H1 from "../UI/Tags/H1";
import ExperimentForm from "../sections/NewExperiment/ExperimentForm";
import { useLanguage } from "../../context/LanguageContext";
import QuestionnaireForm from "../sections/NewExperiment/QuestionnaireForm";
import { createExperiment } from "../../context/experiment-api";
import type { SelectedQuestionnaire } from "../../context/types";

const Experiment = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [ethics, setEthics] = useState("");
  const [information, setInformation] = useState("");
  const [languageError, setLanguageError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedQuestionnaire[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddQuestionnaire = (questionnaire: SelectedQuestionnaire) => {
    const newLangs =
      questionnaire.questionnaire.versions.at(-1)?.languages ?? [];
    const commonLangs = selected.reduce(
      (acc, item) =>
        acc.filter((l: string) =>
          (item.questionnaire.versions.at(-1)?.languages ?? []).includes(l),
        ),
      newLangs,
    );

    if (commonLangs.length === 0 && selected.length > 0) {
      setLanguageError(t("noCommonLanguage"));
      return;
    }

    setLanguageError(null);
    setSelected((prev) => [...prev, questionnaire]);
  };

  const handleSave = async () => {
    if (!name.trim() || !ethics.trim()) {
      setError(t("required"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createExperiment({
        name,
        ethics_approval_number: ethics,
        information_text: information || null,
        questionnaires: selected.map((item, index) => ({
          questionnaire_id: item.questionnaire.id,
          version: item.questionnaire.versions.at(-1)?.version ?? "",
          occasion: item.occasion,
          position: index + 1,
        })),
      });
      void navigate("/admin");
    } catch {
      setError("Hiba történt a mentés során.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[1160px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24]">
      <main className="max-w-[880px] mx-[auto] my-[0] px-[24px] py-[40px] flex flex-col gap-[24px]">
        <div className="flex flex-col gap-[6px]">
          <Link
            to="/admin"
            className="text-[14px] no-underline text-[blue] hover:text-[darkblue]"
          >
            ← {t("experiments")}
          </Link>
          {H1(t("newExperiment"))}
        </div>
        <ExperimentForm
          name={name}
          ethics={ethics}
          information={information}
          onNameChange={setName}
          onEthicsChange={setEthics}
          onInformationChange={setInformation}
        />
        <QuestionnaireForm
          selected={selected}
          setSelected={setSelected}
          onAdd={handleAddQuestionnaire}
        />
        {languageError && (
          <p className="text-[14px] text-[#B42318]">{languageError}</p>
        )}
        <div
          role="note"
          className="flex gap-[12px] flex-start px-[16px] py-[14px] border-[1px] border-[solid] border-[#E5C77A] bg-[#FFF8E5] rounded-[10px] text-[#5B6470] text-[14px]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="none mt-[1px]"
          >
            <circle cx="9" cy="9" r="7.5"></circle>
            <path d="M9 5v5M9 12.5v.5"></path>
          </svg>
          <span>{t("experimentNote")}</span>
        </div>
        {error && <p className="text-[14px] text-[#B42318]">{error}</p>}
        <div className="flex justify-end gap-[12px] flex-wrap">
          <Link
            to="/admin"
            className="inline-flex items-center min-h-[44px] px-[20px] py-[0] rounded-[8px] border-[1px] border-[solid] border-[#C3C9D1] text-[#1B1F24] text-[15px] font-medium no-underline bg-[#FFFFFF]"
          >
            {t("cancel")}
          </Link>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={loading}
            className="inline-flex items-center min-h-[44px] px-[20px] py-[0] rounded-[8px] text-[#FFFFFF] text-[15px] font-medium bg-[#2457C5] disabled:opacity-50"
          >
            {loading ? "..." : t("save")}
          </button>
        </div>
      </main>
    </div>
  );
};

export default Experiment;
