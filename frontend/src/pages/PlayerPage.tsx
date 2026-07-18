import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { DETAIL_QUERY } from "../graphql/queries";
import { useProfile } from "../context/ProfileContext";
import { ErrorState } from "../components/EmptyState";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import {
  getPlaybackProgress,
  setPlaybackProgress,
  clearPlaybackProgress,
} from "../lib/storage";
import { useViewingMutations } from "../hooks/useViewingMutations";
import { runtime } from "../lib/format";
import type { Title } from "../types";

const TICK_MS = 250;

export function PlayerPage() {
  const { id = "" } = useParams();
  const [searchParams] = useSearchParams();
  const episode = searchParams.get("ep");
  const navigate = useNavigate();
  const { profileId } = useProfile();
  const { recordProgress } = useViewingMutations();
  const lastSyncedRef = useRef(0);
  const { data, loading, error } = useQuery<{ title: Title | null }>(DETAIL_QUERY, {
    variables: { id, profileId },
    skip: !id,
  });

  const t = data?.title;
  useDocumentTitle(t ? `Watching ${t.name} · StreamGraph` : "StreamGraph");

  const durationSec = useMemo(
    () => Math.max(90, Math.min(240, (t?.runtimeMinutes ?? 100) * 0.4)),
    [t?.runtimeMinutes],
  );

  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const startRef = useRef<number | null>(null);
  const accruedRef = useRef(0);
  const initialized = useRef(false);

  useEffect(() => {
    if (!t || initialized.current) return;
    const saved = getPlaybackProgress(profileId, t.id);
    const startAt =
      saved && saved.duration === durationSec
        ? Math.min(saved.elapsed, durationSec - 1)
        : 0;
    accruedRef.current = startAt;
    setElapsed(startAt);
    setDone(startAt >= durationSec - 0.5);
    setPlaying(startAt < durationSec - 0.5);
    initialized.current = true;
  }, [t, profileId, durationSec]);

  useEffect(() => {
    initialized.current = false;
    setElapsed(0);
    setDone(false);
    setPlaying(true);
    accruedRef.current = 0;
  }, [id]);

  useEffect(() => {
    if (!t || !playing || done) return;
    startRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const next =
        accruedRef.current + (now - (startRef.current ?? now)) / 1000;
      if (next >= durationSec) {
        setElapsed(durationSec);
        setDone(true);
        setPlaying(false);
        accruedRef.current = durationSec;
        clearPlaybackProgress(profileId, t.id);
        void recordProgress(t.id, 1).catch(() => {});
        return;
      }
      setElapsed(next);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [playing, done, durationSec, t, profileId]);

  const syncProgress = (completion: number) => {
    if (!t || completion <= 0) return;
    if (Math.abs(completion - lastSyncedRef.current) < 0.04) return;
    lastSyncedRef.current = completion;
    void recordProgress(t.id, completion).catch(() => {});
  };

  useEffect(() => {
    if (!t || done) return;
    const save = () => {
      setPlaybackProgress(profileId, t.id, {
        elapsed: accruedRef.current,
        duration: durationSec,
        updatedAt: new Date().toISOString(),
      });
      syncProgress(accruedRef.current / durationSec);
    };
    const interval = window.setInterval(save, 4000);
    return () => {
      window.clearInterval(interval);
      if (accruedRef.current > 0 && !done) save();
    };
  }, [t, profileId, durationSec, done]);

  const pause = () => {
    if (!playing) return;
    const now = performance.now();
    accruedRef.current += (now - (startRef.current ?? now)) / 1000;
    setPlaying(false);
    if (t) {
      setPlaybackProgress(profileId, t.id, {
        elapsed: accruedRef.current,
        duration: durationSec,
        updatedAt: new Date().toISOString(),
      });
      syncProgress(accruedRef.current / durationSec);
    }
  };

  const resume = () => {
    if (done) {
      accruedRef.current = 0;
      setElapsed(0);
      setDone(false);
      if (t) clearPlaybackProgress(profileId, t.id);
    }
    setPlaying(true);
  };

  const seek = (pct: number) => {
    const next = Math.max(0, Math.min(durationSec, pct * durationSec));
    accruedRef.current = next;
    setElapsed(next);
    setDone(next >= durationSec - 0.5);
    setPlaying(next < durationSec - 0.5);
    if (t) {
      if (next >= durationSec - 0.5) clearPlaybackProgress(profileId, t.id);
      else {
        setPlaybackProgress(profileId, t.id, {
          elapsed: next,
          duration: durationSec,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  };

  const progress = Math.min(1, elapsed / durationSec);

  if (error && !t) {
    return (
      <main className="player-page">
        <ErrorState title="Playback unavailable" detail={error.message} />
      </main>
    );
  }

  if (loading && !t) {
    return <main className="player-page player-loading" />;
  }

  if (!t) {
    return (
      <main className="player-page">
        <ErrorState
          title="Title missing"
          detail="Can’t simulate playback without a catalog entity."
          onRetry={() => navigate("/")}
        />
      </main>
    );
  }

  return (
    <main
      className="player-page"
      style={{
        backgroundImage: t.backdropUrl
          ? `linear-gradient(180deg, rgba(6,8,12,0.55), rgba(6,8,12,0.92)), url(${t.backdropUrl})`
          : undefined,
      }}
    >
      <div className="player-grain" aria-hidden />
      <header className="player-top">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate(`/title/${t.id}`)}
        >
          ← Back
        </button>
        <p className="player-brand">StreamGraph · simulated stream</p>
      </header>

      <div className="player-stage reveal">
        <p className="brand-mark">Now playing</p>
        <h1 className="player-title">{t.name}</h1>
        {episode ? <p className="player-episode pill subtle">{episode}</p> : null}
        <p className="player-meta">
          {t.year}
          {t.runtimeMinutes ? ` · ${runtime(t.runtimeMinutes)}` : ""}
          {" · "}
          progress saved locally per profile
        </p>

        <div className="player-screen">
          <div className="player-beam" aria-hidden />
          {done ? (
            <div className="player-end">
              <p>End of demo reel</p>
              <div className="cta-row">
                <button type="button" className="btn-play" onClick={resume}>
                  ▶ Replay
                </button>
                <Link className="btn-ghost" to={`/title/${t.id}`}>
                  Title details
                </Link>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="player-big"
              onClick={() => (playing ? pause() : resume())}
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? "❚❚" : "▶"}
            </button>
          )}
        </div>

        <div className="player-controls">
          <button
            type="button"
            className="btn-ghost compact"
            onClick={() => (playing ? pause() : resume())}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <input
            type="range"
            className="player-seek"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(e) => seek(Number(e.target.value) / 1000)}
            aria-label="Seek"
          />
          <span className="player-time">
            {fmt(elapsed)} / {fmt(durationSec)}
          </span>
        </div>
      </div>
    </main>
  );
}

function fmt(sec: number): string {
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}
