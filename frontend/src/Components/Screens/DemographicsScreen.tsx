import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  getSession,
  updateDemographics,
  getExperiment,
} from "../../context/experiment-api";
import {
  startDemographics,
  getDemographicsStatus,
} from "../../context/participant-api";
import StepIndicator from "../UI/StepIndicator";
import Spinner from "../UI/Spinner";

const POLL_INTERVAL_MS = 3000;

const DemographicsScreen = () => {
  const { session_id } = useParams<{ session_id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [displayUrl, setDisplayUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(false);

  const renderContent = () => {
    if (error) return <p className="text-[#B42318]">{error}</p>;
    if (displayUrl)
      return (
        <iframe
          src={displayUrl}
          className="flex-1 w-full border-[2px] border-dashed border-[#9AA3AE] rounded-[12px] min-h-[500px]"
          title={t("demographics")}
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

        if (cancelled) return;

        const result = await startDemographics({
          participant_pseudonym: s.participant_pseudonym,
          session_ref: s.id,
          group_ref: exp.ethics_approval_number,
          language: s.language,
        });

        if (cancelled) return;

        setDisplayUrl(result.display_url);
        await updateDemographics(session_id, result.demographics_id);

        intervalId = setInterval(async () => {
          if (cancelled) {
            clearInterval(intervalId!);
            return;
          }
          const status = await getDemographicsStatus(result.demographics_id);
          if (status.status === "completed") {
            clearInterval(intervalId!);
            void navigate(`/session/${session_id}/questionnaire/0`);
          }
        }, POLL_INTERVAL_MS);

        pollingRef.current = intervalId;
      } catch {
        if (!cancelled)
          setError("Hiba történt a demográfiai adatok betöltésekor.");
      }
    })();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (pollingRef.current) clearInterval(pollingRef.current);
      startedRef.current = false;
    };
  }, [session_id]);

  return (
    <div className="min-h-[860px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24] flex flex-col">
      <div className="flex justify-end p-[16px_24px_0]">
        {/* nyelvváltó majd ide kerül */}
      </div>
      <div className="max-w-[760px] w-full mx-auto px-[24px] pt-[8px] box-border">
        <StepIndicator
          steps={[
            { label: `1. ${t("information")}`, active: false },
            { label: `2. ${t("consent")}`, active: false },
            { label: `3. ${t("demographics")}`, active: true },
            { label: `4. ${t("questionnaires")}`, active: false },
          ]}
        />
      </div>
      <main className="max-w-[760px] w-full mx-auto px-[24px] py-[16px] box-border flex flex-col gap-[16px] flex-1">
        {renderContent()}
      </main>
    </div>
  );
};

export default DemographicsScreen;
