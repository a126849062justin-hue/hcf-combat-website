"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useArena, techniques } from "../lib/store";
const ArenaScene = dynamic(() => import("./ArenaScene"), {
  ssr: false,
  loading: () => (
    <div className="scene-loading" role="status">
      正在點亮擂台
    </div>
  ),
});
const FighterScene = dynamic(() => import("./FighterScene"), {
  ssr: false,
});
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function useVisible(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      (e) => setVisible(e[0].isIntersecting),
      { rootMargin: "100px" },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return visible;
}
export function ArenaJourney() {
  const ref = useRef<HTMLDivElement>(null),
    visible = useVisible(ref),
    entered = useArena((s) => s.entered),
    low = useArena((s) => s.low),
    motion = useArena((s) => s.motion),
    retired = useArena((s) => s.retired),
    ready = useArena((s) => s.sceneReady);
  const [orbit, setOrbit] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (visible && !low && motion) useArena.getState().set({ entered: true });
  }, [visible, low, motion]);
  useEffect(() => {
    if (!entered || ready || failed) return;
    const timer = setTimeout(() => setFailed(true), 20000);
    return () => clearTimeout(timer);
  }, [entered, ready, failed]);
  return (
    <div className="arena-sticky" data-ready={ready} ref={ref}>
      <img
        className="arena-poster"
        src="/assets/arena/arena-poster.webp"
        width="1440"
        height="900"
        alt="HCF 品牌擂台概念場景 包含入口 擂台 沙包與原始鯊魚標誌"
        loading="lazy"
      />
      {entered && !failed && !retired && (
        <SceneBoundary
          onError={() => setFailed(true)}
          fallback={<span className="scene-fallback">以靜態場景繼續探索</span>}
        >
          <ArenaScene
            active={visible && motion}
            low={low}
            orbit={orbit}
            failed={() => setFailed(true)}
          />
        </SceneBoundary>
      )}
      {entered && !ready && !failed && (
        <div className="scene-loading" role="status">
          正在點亮擂台
        </div>
      )}
      <div className="scene-vignette" />
      <div className="scene-controls">
        <span className="scene-kicker">HCF ARENA</span>
        {!entered || failed ? (
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              useArena.getState().set({ entered: true, sceneReady: false });
            }}
          >
            開啟擂台探索
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={orbit}
            onClick={() => setOrbit(!orbit)}
          >
            {orbit ? "回到故事鏡頭" : "自由環繞"}
          </button>
        )}
        <a href="#training">前往訓練</a>
        <small>
          {orbit ? "拖曳環繞 捲動繼續故事" : "向下滑動探索 音效可在小鯊內開啟"}
        </small>
      </div>
    </div>
  );
}
export function TechniqueExperience() {
  const ref = useRef<HTMLDivElement>(null),
    visible = useVisible(ref),
    motion = useArena((s) => s.motion),
    retired = useArena((s) => s.retired),
    low = useArena((s) => s.low),
    index = useArena((s) => s.technique),
    running = useArena((s) => s.running),
    speed = useArena((s) => s.speed);
  const [enabled, setEnabled] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [hasModel, setHasModel] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setHasModel(true), []);
  const onFailure = useCallback(() => { setFailed(true); setHasModel(false); }, []);
  const playing = running && (motion || manualPlay);
  useEffect(() => {
    if (!motion) setManualPlay(false);
  }, [motion]);
  useEffect(() => {
    const n = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (visible && motion && !n.connection?.saveData) setEnabled(true);
  }, [visible, motion]);
  useEffect(() => {
    if (!enabled || hasModel || failed || retired) return;
    const timer = setTimeout(onFailure, 30000);
    return () => clearTimeout(timer);
  }, [enabled, hasModel, failed, retired, onFailure]);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const stage = ref.current;
    const update = () => setFullscreen(document.fullscreenElement === stage);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(() => {
    const stage = ref.current;
    if (!expanded || !stage) return;
    // Keep a keyboard user in the same controls when the browser denies native fullscreen.
    function keydown(e: KeyboardEvent) {
      if (e.key === "Escape") setExpanded(false);
      if (e.key !== "Tab") return;
      const controls = stage!.querySelectorAll<HTMLElement>("button, select");
      const first = controls[0], last = controls[controls.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
    stage.querySelector<HTMLElement>("[data-expand]")?.focus({ preventScroll: true });
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [expanded]);
  async function toggleFullscreen() {
    const stage = ref.current;
    if (!stage) return;
    if (expanded) {
      setExpanded(false);
      requestAnimationFrame(() => stage.closest("#technique")?.scrollIntoView({ block: "start" }));
      return;
    }
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen();
      return;
    }
    if (document.fullscreenEnabled && stage.requestFullscreen) {
      try {
        await stage.requestFullscreen();
        return;
      } catch {
        // Some embedded browsers expose the API but refuse the request.
      }
    }
    setExpanded(true);
  }
  const [name, label, detail] = techniques[index];
  const poster = ["jab", "cross", "hook", "lowkick", "knee", "elbow"][index];
  return (
    <>
    <div className="technique-layout" ref={ref}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
      aria-labelledby={expanded ? "technique-heading" : undefined}
      data-lenis-prevent={expanded ? "" : undefined}>
      <header className="shark-heading">
        <p className="eyebrow">03　HCF SHARK</p>
        <h2 id="technique-heading">小鯊上擂台</h2>
      </header>
      <div className="technique-stage">
        <div className="shark-lights" aria-hidden="true" />
        <div className="shark-view" role="img" aria-label={`小鯊示範${techniques[index][1]}`}>
          {!hasModel && (
            <img src={`/assets/arena/shark/${poster}.webp`} alt="" width="640" height="640" loading="lazy" />
          )}
          {enabled && !failed && !retired && (
            <SceneBoundary onError={onFailure} fallback={null}>
              <FighterScene active={visible && playing} low={low} ready={onReady} failed={onFailure} />
            </SceneBoundary>
          )}
        </div>
      </div>
      <div className="technique-description" aria-live="polite">
        <span className="move-display" aria-hidden="true">{name}</span>
        <h3>{label}</h3>
        <p>{detail}</p>
      </div>
      <div className="technique-controls">
          {!enabled || failed ? (
            <>
              <button type="button" onClick={() => {
                setFailed(false);
                setEnabled(true);
                setManualPlay(true);
                useArena.getState().set({ running: true });
              }}>{failed ? "重新載入 3D" : "開啟 3D 小鯊"}</button>
              <span role="status">{failed ? "目前顯示動作圖" : "點選動作看示範圖"}</span>
            </>
          ) : !hasModel ? (
            <span role="status">正在載入 3D 小鯊</span>
          ) : (
            <>
              <button type="button" aria-pressed={playing} onClick={() => {
                setManualPlay(true);
                useArena.getState().set({ running: !playing });
              }}>{playing ? "暫停動作" : "播放動作"}</button>
              <label>
                <span className="sr-only">播放速度</span>
                <select value={speed} onChange={(e) => useArena.getState().set({ speed: Number(e.target.value) })}>
                  <option value="0.65">慢速</option>
                  <option value="1">正常速度</option>
                  <option value="1.3">快速</option>
                </select>
              </label>
            </>
          )}
          <button type="button" data-expand="" onClick={toggleFullscreen}
            aria-pressed={fullscreen || expanded}>{fullscreen || expanded ? "退出全螢幕" : "全螢幕"}</button>
      </div>
      <div className="technique-panel">
        <p className="eyebrow">選擇動作<span>0{index + 1} / 06</span></p>
        <div
          className="technique-options"
          role="group"
          aria-label="選擇動作示意"
        >
          {techniques.map(([en, cn], i) => (
            <button
              type="button"
              key={en}
              aria-pressed={index === i}
              onClick={() => useArena.getState().set({ technique: i })}
            >
              <span>{en}</span>
              <small>{cn}</small>
            </button>
          ))}
        </div>
      </div>
      <p className="shark-hint">拖曳小鯊旋轉視角</p>
    </div>
    <div className="technique-foot">
      <p>小鯊的動作為立體示意　實際訓練請由教練現場帶領</p>
      <a className="text-link" href="/booking.html#private=unsure">讓教練陪我練習</a>
    </div>
    </>
  );
}
