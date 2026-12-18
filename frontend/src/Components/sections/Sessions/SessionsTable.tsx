import { useState, useEffect } from "react";
import type { Session } from "../../../context/types";
import { getSessions } from "../../../context/experiment-api";
import SessionTableElement from "./SessionTableElement";
import { useLanguage } from "../../../context/LanguageContext";
import type { SessionFilter } from "../../Screens/Sessions";

interface Props {
  filter: SessionFilter;
}

const PAGE_SIZE = 10;

const SessionTable = ({ filter }: Props) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [page, setPage] = useState(0);
  const { t } = useLanguage();

  useEffect(() => {
    getSessions()
      .then((response) => setSessions(response))
      .catch((err) => console.log(`Error: ${err.message}`));
  }, []);

  // Visszaállítja az első oldalra ha változik a filter
  useEffect(() => {
    setPage(0);
  }, [filter]);

  const filtered = sessions.filter((s) => {
    if (filter.language && s.language !== filter.language) return false;
    if (filter.status && s.status !== filter.status) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (
        !s.experiment_name.toLowerCase().includes(q) &&
        !s.participant_pseudonym.toLowerCase().includes(q)
      )
        return false;
    }
    if (filter.startFrom && s.started_at < filter.startFrom) return false;
    if (filter.startTo && s.started_at > filter.startTo + "T23:59:59")
      return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div>
      <table className="w-full border-collapse text-[15px] min-w-[820px]">
        <thead>
          <tr className="text-left text-[#5b6470] text-[13px]">
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("experiment")}
            </th>
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("participant")}
            </th>
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("language")}
            </th>
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("start")}
            </th>
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("end")}
            </th>
            <th className="px-[20px] py-[14px] font-medium border-b border-[#d9dde3]">
              {t("status")}
            </th>
          </tr>
        </thead>
        <tbody>
          {paginated.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-[20px] py-[32px] text-center text-[#5b6470] text-[14px]"
              >
                {t("noResults")}
              </td>
            </tr>
          ) : (
            paginated.map((session) => (
              <SessionTableElement key={session.id} session={session} />
            ))
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 px-4 py-3 text-sm text-[#5b6470]">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 rounded border border-[#d9dde3] disabled:opacity-40 hover:bg-[#f5f7f9]"
          >
            ←
          </button>
          <span>
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-3 py-1 rounded border border-[#d9dde3] disabled:opacity-40 hover:bg-[#f5f7f9]"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
};

export default SessionTable;
