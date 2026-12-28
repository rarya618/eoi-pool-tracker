import { createContext, useContext, useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import type { Occupation, Subclass } from "../data/occupations";
import type { Round, RoundResultRow } from "../data/rounds";

export function monthToISODate(asAtMonth: string): string {
  const [mm, yyyy] = asAtMonth.split("/");
  return `${yyyy}-${mm}-01`;
}

interface AppData {
  occupations: Occupation[];
  rounds: Round[];
  loading: boolean;
  error: string | null;
}

const initialState: AppData = { occupations: [], rounds: [], loading: true, error: null };

export const DataContext = createContext<AppData>(initialState);

export function useAppData(): AppData {
  return useContext(DataContext);
}

export function useLoadAppData(): AppData {
  const [state, setState] = useState<AppData>(initialState);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [occSnap, roundSnap] = await Promise.all([
          getDocs(collection(db, "occupations")),
          getDocs(collection(db, "rounds")),
        ]);

        const occupations: Occupation[] = occSnap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              anzsco: data.anzsco as string,
              name: data.name as string,
              proRata: Boolean(data.proRata),
              history: [],
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));

        const rounds: Round[] = roundSnap.docs
          .map((d) => {
            const data = d.data();
            const results: RoundResultRow[] = ((data.results ?? []) as Array<Record<string, unknown>>)
              .map((r) => ({
                occupationId: r.anzsco as string,
                anzsco: r.anzsco as string,
                name: r.name as string,
                cutoff: (r.cutoff as number | null) ?? 0,
                invited: Boolean(r.invited),
              }))
              .sort((a, b) => b.cutoff - a.cutoff);

            return {
              id: d.id,
              date: monthToISODate(data.asAtMonth as string),
              subclass: data.subclass as Subclass,
              totalInvitations: (data.totalInvitations as number) ?? 0,
              results,
            };
          })
          .sort((a, b) => a.date.localeCompare(b.date));

        if (!cancelled) setState({ occupations, rounds, loading: false, error: null });
      } catch (e) {
        if (!cancelled) {
          setState((s) => ({ ...s, loading: false, error: e instanceof Error ? e.message : String(e) }));
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function useOccupationHistory(anzsco: string | undefined): { history: Occupation["history"]; loading: boolean; failed: boolean } {
  const [history, setHistory] = useState<Occupation["history"]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (!anzsco) {
      setHistory([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setHistory([]);
    setLoading(true);

    async function load() {
      const snap = await getDocs(collection(db, "occupations", anzsco as string, "history"));
      const points = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            roundId: d.id,
            date: monthToISODate(data.asAtMonth as string),
            subclass: data.subclass as Subclass,
            cutoff: (data.cutoff as number | null) ?? 0,
            invited: Boolean(data.invited),
            invitedCount: (data.invitedCount as number | null) ?? 0,
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));

      if (!cancelled) {
        setHistory(points);
        setLoading(false);
      }
    }

    load().catch(() => {
      if (cancelled) return;
      setFailed(true);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [anzsco]);

  return { history, loading, failed };
}
