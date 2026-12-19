import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import type { SatelliteLabCommand, SatelliteSensorMode } from '@/scenes/types';
import { GEO_REGIONS_DATA } from '@/scenes/SatelliteLab/data/satelliteLabData';
import {
  VQA_PRESETS,
  buildSatqueryTrace,
  type SatqueryTracePlan,
} from './satqueryTrace';

interface SatqueryVqaRunnerProps {
  onCommand: (cmd: SatelliteLabCommand) => void;
  activeSensorMode: SatelliteSensorMode;
  activeRegionId: string;
}

export function SatqueryVqaRunner({
  onCommand,
  activeSensorMode,
  activeRegionId,
}: SatqueryVqaRunnerProps) {
  const reduced = usePrefersReducedMotion();
  const [queryInput, setQueryInput] = useState(VQA_PRESETS[0].query);
  const [plan, setPlan] = useState<SatqueryTracePlan | null>(null);
  const [step, setStep] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const seqRef = useRef(0);

  const activeRegion =
    plan?.region ??
    GEO_REGIONS_DATA.find((r) => r.id === activeRegionId) ??
    GEO_REGIONS_DATA[0];

  const emitStepCommand = (targetPlan: SatqueryTracePlan, nextStep: number | null) => {
    const stageInfo =
      nextStep !== null
        ? targetPlan.stages.find((s) => s.step === nextStep)
        : undefined;
    seqRef.current += 1;
    onCommand({
      seq: seqRef.current,
      regionId: targetPlan.region.id,
      sensorMode: stageInfo?.sensorMode ?? targetPlan.targetSensorMode,
      activeAgentStep: nextStep,
      highlightEvidence: nextStep === 10,
    });
  };

  const startTrace = (rawQuery: string, forcedRegionId?: string) => {
    const nextPlan = buildSatqueryTrace(rawQuery, forcedRegionId);
    setPlan(nextPlan);
    setQueryInput(nextPlan.query);

    if (reduced) {
      setStep(10);
      setRunning(false);
      emitStepCommand(nextPlan, 10);
    } else {
      setStep(1);
      setRunning(true);
      emitStepCommand(nextPlan, 1);
    }
    scheduleScrollRefresh(250);
  };

  useEffect(() => {
    if (!running || !plan || reduced) return;
    if (step >= 10) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = step + 1;
      setStep(next);
      emitStepCommand(plan, next);
      if (next >= 10) setRunning(false);
    }, 750);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, step, plan, reduced]);

  const jumpToStep = (targetStep: number) => {
    if (!plan) return;
    const clamped = Math.min(10, Math.max(1, targetStep));
    setRunning(false);
    setStep(clamped);
    emitStepCommand(plan, clamped);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    startTrace(queryInput);
  };

  const handleReset = () => {
    setRunning(false);
    setPlan(null);
    setStep(0);
    seqRef.current += 1;
    onCommand({
      seq: seqRef.current,
      regionId: activeRegion.id,
      sensorMode: 'optical',
      activeAgentStep: null,
      highlightEvidence: false,
    });
    scheduleScrollRefresh(250);
  };

  const currentStage = plan ? plan.stages.find((s) => s.step === step) ?? null : null;
  const synthesisReady = Boolean(plan && step >= 8);

  return (
    <div
      data-surface="dark"
      className="border border-t-0 border-noir-wineLine/90 bg-noir-deep text-noir-ivory"
      aria-label="SATQUERY AI interactive VQA trace runner"
    >
      {/* Runner Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-noir-wineLine/80 bg-noir-bg/70 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="h-1.5 w-1.5 bg-noir-rose" aria-hidden />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-noir-rose sm:text-[11px]">
            LIVE VQA TRACE RUNNER
          </span>
          <span className="border border-noir-wineLine px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-noir-secondary">
            SIMULATED ARCHITECTURAL TRACE
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-noir-secondary">
          <span>{activeRegion.code}</span>
          <span className="text-noir-wineLine" aria-hidden>
            /
          </span>
          <span className="text-noir-ivory">{activeSensorMode.toUpperCase()}</span>
        </div>
      </div>

      {/* Presets + Prompt Input Bar */}
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preset VQA queries">
          {VQA_PRESETS.map((preset) => {
            const active =
              (plan?.region.id ?? activeRegionId) === preset.regionId &&
              queryInput.trim() === preset.query;
            return (
              <button
                key={preset.regionId}
                type="button"
                onClick={() => startTrace(preset.query, preset.regionId)}
                aria-pressed={active}
                className="ub-btn !min-h-[34px] !px-2.5 !py-1 !text-[10px]"
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Ask a geospatial question (e.g., Inspect urban radar backscatter or coastal channels)…"
            aria-label="Natural-language geospatial query"
            className="h-11 min-w-0 flex-1 border border-noir-wineLine bg-noir-bg/90 px-3.5 font-mono text-xs text-noir-ivory placeholder:text-noir-secondary/60 focus:border-noir-rose focus:outline-none sm:text-[13px]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="ub-cta-primary inline-flex h-11 items-center justify-center gap-2 px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            >
              <Play size={13} aria-hidden />
              <span>Run Trace</span>
            </button>

            {plan && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (step >= 10) {
                      setStep(1);
                      setRunning(true);
                      emitStepCommand(plan, 1);
                    } else {
                      setRunning((r) => !r);
                    }
                  }}
                  className="ub-btn h-11 !px-3"
                  aria-label={running ? 'Pause trace' : 'Resume trace'}
                >
                  {running ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}
                  <span>{running ? 'Pause' : step >= 10 ? 'Replay' : 'Resume'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStep(step - 1)}
                  disabled={step <= 1}
                  className="ub-btn h-11 !px-2.5"
                  aria-label="Previous trace stage"
                >
                  <ChevronLeft size={14} aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStep(step + 1)}
                  disabled={step >= 10}
                  className="ub-btn h-11 !px-2.5"
                  aria-label="Next trace stage"
                >
                  <ChevronRight size={14} aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="ub-btn h-11 !px-3"
                  aria-label="Reset VQA trace"
                >
                  <RotateCcw size={13} aria-hidden />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </>
            )}
          </div>
        </form>

        {/* Interactive 10-Stage Trace Rail */}
        {plan && (
          <div className="space-y-4 border-t border-noir-wineLine/80 pt-4">
            <div
              className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0 lg:grid-cols-10"
              role="group"
              aria-label="10-stage multi-agent execution rail"
            >
              {plan.stages.map((st) => {
                const isActive = st.step === step;
                const isDone = st.step < step;
                return (
                  <button
                    key={st.agentId}
                    type="button"
                    onClick={() => jumpToStep(st.step)}
                    aria-pressed={isActive}
                    className={`min-h-[40px] shrink-0 border px-2.5 py-1.5 text-left font-mono transition-colors sm:min-w-0 ${
                      isActive
                        ? 'border-noir-rose bg-noir-rose text-noir-deep font-semibold'
                        : isDone
                        ? 'border-noir-rose/55 bg-noir-rose/10 text-noir-ivory hover:border-noir-rose'
                        : 'border-noir-wineLine bg-noir-bg/70 text-noir-secondary hover:border-noir-rose/60 hover:text-noir-ivory'
                    }`}
                  >
                    <span className="block text-[9px] uppercase tracking-wider opacity-80">
                      {String(st.step).padStart(2, '0')}
                    </span>
                    <span className="block truncate text-[10px] tracking-tight">
                      {st.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Telemetry */}
            {currentStage && (
              <div
                className="grid gap-3 border border-noir-wineLine/80 bg-noir-bg/65 p-4 lg:grid-cols-12"
                aria-live="polite"
              >
                <div className="space-y-1.5 lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                    <span className="text-noir-rose">
                      STAGE {String(currentStage.step).padStart(2, '0')} / 10
                    </span>
                    <span className="text-noir-wineLine" aria-hidden>
                      ·
                    </span>
                    <span className="text-noir-ivory">{currentStage.toolCall}</span>
                  </div>
                  <p className="font-display text-base font-medium text-noir-ivory">
                    {currentStage.label}
                  </p>
                  <p className="font-mono text-[11px] text-noir-secondary">
                    {plan.routingReason}
                  </p>
                </div>

                <div className="space-y-2 border-t border-noir-wineLine/60 pt-3 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                  <p className="text-sm leading-relaxed text-noir-ivory/90">
                    {currentStage.payloadSummary}
                  </p>
                  <div className="grid gap-2 font-mono text-[11px] text-noir-secondary sm:grid-cols-2">
                    <p>
                      <span className="text-noir-rose">IN:</span> {currentStage.inputs}
                    </p>
                    <p>
                      <span className="text-noir-rose">OUT:</span> {currentStage.outputs}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Grounded Multimodal Synthesis & XAI Attribution (Stages 08..10) */}
            {synthesisReady && (
              <div className="grid gap-px border border-noir-wineLine bg-noir-wineLine lg:grid-cols-12">
                <div className="space-y-2 bg-noir-bg/85 p-4 lg:col-span-7">
                  <p className="ub-label text-noir-rose">
                    Grounded Optical + SAR Synthesis — {plan.region.name}
                  </p>
                  <p className="text-xs leading-relaxed text-noir-ivory/85 sm:text-[13px]">
                    {plan.region.opticalAnalysis}
                  </p>
                  <p className="text-xs leading-relaxed text-noir-ivory/80 sm:text-[13px]">
                    {plan.region.sarAnalysis}
                  </p>
                </div>

                <div className="space-y-2.5 bg-noir-deep/95 p-4 lg:col-span-5">
                  <p className="ub-label">XAI Attribution Overlays</p>
                  <ul className="space-y-2">
                    {plan.region.evidenceBoxes.map((ev) => (
                      <li
                        key={ev.id}
                        className="border border-noir-wineLine/80 bg-noir-bg/75 p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                          <span className="text-noir-ivory">{ev.label}</span>
                          <span className="border border-noir-rose/60 px-1.5 py-0.5 text-noir-rose">
                            {ev.modality}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-snug text-noir-secondary">
                          {ev.rationale}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
