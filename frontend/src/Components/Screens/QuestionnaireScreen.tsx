import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  getSession,
  addResponse,
  getExperiment,
} from "../../context/experiment-api";
import {
  startResponse,
  getResponseStatus,
} from "../../context/questionnaire-api";
import type { Experiment } from "../../context/types";
import StepIndicator from "../UI/StepIndicator";
import Spinner from "../UI/Spinner";

const POLL_INTERVAL_MS = 3000;

const QuestionnaireScreen = () => {
  const { session_id, index } = useParams<{
    session_id: string;
    index: string;
  }>();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [displayUrl, setDisplayUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentIndex = Number.parseInt(index ?? "0", 10);
  const startedRef = useRef(false);

  const renderContent = () => {
    if (error) return <p className="text-[#B42318]">{error}</p>;
    if (displayUrl)
      return (
        <iframe
          src={displayUrl}
          className="flex-1 w-full border-[2px] border-dashed border-[#9AA3AE] rounded-[12px] min-h-[500px]"
          title={t("questionnaire")}
        />
      );
    return <Spinner />;
  };

  useEffect(() => {
    if (!session_id) return;
    if (startedRef.current) return;
    startedRef.current = true;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    void (async () => {
      try {
        const s = await getSession(session_id);
        const exp = await getExperiment(s.experiment_id);
        setExperiment(exp);

        const questionnaires = exp.questionnaires.toSorted(
          (a, b) => a.position - b.position,
        );
        const current = questionnaires[currentIndex];
        if (!current) return;

        const result = await startResponse(current.questionnaire_id, {
          participant_pseudonym: s.participant_pseudonym,
          session_ref: s.id,
          group_ref: exp.ethics_approval_number,
          language: s.language,
          occasion: current.occasion,
          // version: current.version,
        });

        if (cancelled) return;

        setDisplayUrl(result.display_url);

        await addResponse(session_id, {
          questionnaire_id: current.questionnaire_id,
          response_id: result.response_id,
        });

        intervalId = setInterval(async () => {
          const status = await getResponseStatus(result.response_id);
          if (status.status === "completed") {
            clearInterval(pollingRef.current!);
            const isLast = currentIndex >= questionnaires.length - 1;
            if (isLast) {
              void navigate(`/session/${session_id}/end`);
            } else {
              void navigate(
                `/session/${session_id}/questionnaire/${currentIndex + 1}`,
              );
            }
          }
        }, POLL_INTERVAL_MS);
      } catch {
        if (!cancelled) setError("Hiba történt a kérdőív betöltésekor.");
      }
    })();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (pollingRef.current) clearInterval(pollingRef.current);
      startedRef.current = false;
    };
  }, [session_id, currentIndex]);

  const questionnaires = experiment?.questionnaires.toSorted(
    (a, b) => a.position - b.position,
  );
  const current = questionnaires?.[currentIndex];

  return (
    <div className="min-h-[860px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24] flex flex-col">
      <div className="flex justify-end p-[16px_24px_0]">
        {/* nyelvváltó majd ide kerül */}
      </div>
      <div className="max-w-[760px] w-full mx-auto px-[24px] pt-[8px] box-border flex flex-col gap-[12px]">
        <StepIndicator
          steps={[
            { label: `1. ${t("information")}`, active: false },
            { label: `2. ${t("consent")}`, active: false },
            { label: `3. ${t("demographics")}`, active: false },
            { label: `4. ${t("questionnaires")}`, active: true },
          ]}
        />
        {current && questionnaires && (
          <div className="text-[15px] text-[#3D4550]">
            {currentIndex + 1}. {t("questionnaires")} {questionnaires.length}-
            {t("outOf")} ·{" "}
            <span className="font-medium text-[#1B1F24]">
              {current.questionnaire_id}
            </span>
          </div>
        )}
      </div>
      <main className="max-w-[760px] w-full mx-auto px-[24px] py-[16px] box-border flex flex-col gap-[16px] flex-1">
        {renderContent()}
      </main>
    </div>
  );
};

export default QuestionnaireScreen;
