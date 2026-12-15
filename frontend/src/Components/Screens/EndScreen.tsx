import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { completeSession } from "../../context/experiment-api";

const EndScreen = () => {
  const { session_id } = useParams<{ session_id: string }>();
  const { t } = useLanguage();

  useEffect(() => {
    if (!session_id) return;
    void completeSession(session_id);
  }, [session_id]);

  return (
    <div className="min-h-[800px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24] flex flex-col p-[16px_24px_24px] box-border">
      <section className="m-auto max-w-[560px] w-full bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[48px_40px] flex flex-col items-center gap-[16px] text-center box-border">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#2457C5"
          strokeWidth="3"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="21" />
          <path d="M15 24.5l6 6 12-13" />
        </svg>
        <h1 className="m-[0] text-[30px] font-semibold">{t("thankYou")}</h1>
        <p className="m-[0] text-[18px] leading-[1.6] text-[#3D4550]">
          {t("thankYouDescription")}
        </p>
      </section>
    </div>
  );
};

export default EndScreen;
