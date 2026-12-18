import { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import SessionTable from "../sections/Sessions/SessionsTable";
import H1 from "../UI/Tags/H1";
import { useLanguage } from "../../context/LanguageContext";

export interface SessionFilter {
  search: string;
  language: "hu" | "en" | "";
  status: "in_progress" | "completed" | "";
  startFrom: string;
  startTo: string;
}

const defaultFilter: SessionFilter = {
  search: "",
  language: "",
  status: "",
  startFrom: "",
  startTo: "",
};

const Sessions = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SessionFilter>(defaultFilter);
  const [applied, setApplied] = useState<SessionFilter>(defaultFilter);
  const btnRef = useRef<SVGSVGElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Kívülre kattintásra bezár
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleApply = () => {
    setApplied(draft);
    setOpen(false);
  };

  const handleReset = () => {
    setDraft(defaultFilter);
    setApplied(defaultFilter);
  };

  // Dropdown pozíciója az SVG alatt
  const getPos = () => {
    if (!btnRef.current) return { top: 0, right: 0 };
    const r = btnRef.current.getBoundingClientRect();
    return { top: r.bottom + 8, right: window.innerWidth - r.right };
  };

  const pos = open ? getPos() : { top: 0, right: 0 };

  return (
    <div className="min-h-[720px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24]">
      <main className="max-w-[1120px] mx-auto my-0 px-[24px] py-[40px] flex flex-col gap-[20px]">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-[6px]">
            {H1(t("runs"))}
            <p className="m-0 text-[14px] text-[#5B6470]">
              {t("runsDescription")}
            </p>
          </div>
          <svg
            ref={btnRef}
            onClick={() => {
              setDraft(applied);
              setOpen((o) => !o);
            }}
            aria-hidden="true"
            fill="#000000"
            width="32px"
            height="32px"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="icon flat-color mr-[24px] cursor-pointer"
          >
            <path
              d="M20.62,3.17A2,2,0,0,0,18.8,2H5.2A2,2,0,0,0,3.7,5.32L9,11.38V21a1,1,0,0,0,.47.85A1,1,0,0,0,10,22a1,1,0,0,0,.45-.11l4-2A1,1,0,0,0,15,19V11.38l5.3-6.06A2,2,0,0,0,20.62,3.17Z"
              style={{ fill: "rgb(0, 0, 0)" }}
            />
          </svg>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9DDE3] rounded-[12px] overflow-x-auto">
          <SessionTable filter={applied} />
        </div>
      </main>

      {open &&
        ReactDOM.createPortal(
          <div
            ref={panelRef}
            style={{ top: pos.top, right: pos.right }}
            className="fixed z-50 w-[320px] bg-white border border-[#D9DDE3] rounded-[12px] shadow-lg p-[20px] flex flex-col gap-[16px]"
          >
            {/* Keresés */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-medium text-[#5B6470]">
                {t("search")}
              </label>
              <input
                type="text"
                value={draft.search}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, search: e.target.value }))
                }
                placeholder={t("searchPlaceholder")}
                className="border border-[#C3C9D1] rounded-[8px] px-[10px] py-[8px] text-[14px] outline-none focus:border-[#2457C5]"
              />
            </div>

            {/* Nyelv */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-medium text-[#5B6470]">
                {t("language")}
              </label>
              <select
                value={draft.language}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    language: e.target.value as SessionFilter["language"],
                  }))
                }
                className="border border-[#C3C9D1] rounded-[8px] px-[10px] py-[8px] text-[14px] bg-white outline-none focus:border-[#2457C5]"
              >
                <option value="">{t("all")}</option>
                <option value="hu">Magyar</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Státusz */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-medium text-[#5B6470]">
                {t("status")}
              </label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    status: e.target.value as SessionFilter["status"],
                  }))
                }
                className="border border-[#C3C9D1] rounded-[8px] px-[10px] py-[8px] text-[14px] bg-white outline-none focus:border-[#2457C5]"
              >
                <option value="">{t("all")}</option>
                <option value="in_progress">{t("inProgress")}</option>
                <option value="completed">{t("completed")}</option>
              </select>
            </div>

            {/* Kezdeti dátum */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-medium text-[#5B6470]">
                {t("startFrom")}
              </label>
              <input
                type="date"
                value={draft.startFrom}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, startFrom: e.target.value }))
                }
                className="border border-[#C3C9D1] rounded-[8px] px-[10px] py-[8px] text-[14px] outline-none focus:border-[#2457C5]"
              />
            </div>
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-medium text-[#5B6470]">
                {t("startTo")}
              </label>
              <input
                type="date"
                value={draft.startTo}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, startTo: e.target.value }))
                }
                className="border border-[#C3C9D1] rounded-[8px] px-[10px] py-[8px] text-[14px] outline-none focus:border-[#2457C5]"
              />
            </div>

            {/* Gombok */}
            <div className="flex gap-[8px] justify-end pt-[4px]">
              <button
                onClick={handleReset}
                className="px-[16px] py-[8px] text-[14px] border border-[#C3C9D1] rounded-[8px] hover:bg-[#f5f7f9]"
              >
                {t("reset")}
              </button>
              <button
                onClick={handleApply}
                className="px-[16px] py-[8px] text-[14px] bg-[#2457C5] text-white rounded-[8px] font-medium hover:bg-[#1a3fa0]"
              >
                {t("apply")}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default Sessions;
