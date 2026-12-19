import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { LAYER_SPECS } from '@/scenes/NeuralNetwork/utils/networkTopology';

interface ResNetGradientLabProps {
  skipEnabled: boolean;
  onSkipChange: (enabled: boolean) => void;
  passDirection: 'forward' | 'backward';
  onPassDirectionChange: (dir: 'forward' | 'backward') => void;
  layerGain: number;
  onLayerGainChange: (gain: number) => void;
  onFireBackprop: () => void;
}

const DEPTH_OPTIONS = [7, 34, 50, 101] as const;

function formatNorm(v: number): string {
  if (v >= 0.01) return v.toFixed(2);
  if (v >= 0.0001) return v.toFixed(4);
  return v.toExponential(1);
}

export function ResNetGradientLab({
  skipEnabled,
  onSkipChange,
  passDirection,
  onPassDirectionChange,
  layerGain,
  onLayerGainChange,
  onFireBackprop,
}: ResNetGradientLabProps) {
  const [depth, setDepth] = useState<(typeof DEPTH_OPTIONS)[number]>(50);

  const layerMetrics = useMemo(
    () =>
      LAYER_SPECS.map((spec) => {
        const steps = 6 - spec.index;
        const plain = Math.pow(layerGain, steps);
        // Identity skip provides an unattenuated +1 gradient path back through the block
        const residual = 1.0 + (spec.index === 6 ? 0 : 0.18 * Math.pow(layerGain, steps));
        const activeValue = skipEnabled ? residual : plain;
        return {
          spec,
          plain,
          residual,
          activeValue,
        };
      }),
    [layerGain, skipEnabled],
  );

  const plainDeepNorm = useMemo(() => Math.pow(layerGain, depth), [layerGain, depth]);
  const maxBar = 1.2;

  return (
    <div
      data-surface="dark"
      className="border border-t-0 border-noir-wineLine/90 bg-noir-deep text-noir-ivory"
      aria-label="Plain vs Residual analytical gradient flow lab"
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-noir-wineLine/80 bg-noir-bg/70 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="h-1.5 w-1.5 bg-noir-rose" aria-hidden />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-noir-rose">
            GRADIENT FLOW TELEMETRY // ANALYTICAL
          </span>
        </div>
        <span className="font-mono text-[11px] text-noir-ivory/85">
          ∂L/∂x = ∂L/∂y · (1 + ∂F/∂x)
        </span>
      </div>

      {/* Synchronized Controls Row */}
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Network topology mode">
            <button
              type="button"
              onClick={() => onSkipChange(true)}
              aria-pressed={skipEnabled}
              className="ub-btn !min-h-[36px] !px-3 !py-1 !text-[11px]"
            >
              Residual (F(x)+x)
            </button>
            <button
              type="button"
              onClick={() => onSkipChange(false)}
              aria-pressed={!skipEnabled}
              className="ub-btn !min-h-[36px] !px-3 !py-1 !text-[11px]"
            >
              Plain (F(x))
            </button>
            <button
              type="button"
              onClick={() =>
                onPassDirectionChange(passDirection === 'forward' ? 'backward' : 'forward')
              }
              aria-pressed={passDirection === 'backward'}
              className="ub-btn !min-h-[36px] !px-3 !py-1 !text-[11px]"
            >
              Flow: {passDirection === 'backward' ? 'Backward ∂L/∂x' : 'Forward x'}
            </button>
          </div>

          <button
            type="button"
            onClick={onFireBackprop}
            className="ub-cta-primary inline-flex h-10 items-center justify-center gap-2 px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
          >
            <RotateCcw size={13} aria-hidden />
            <span>Fire Backprop Wave</span>
          </button>
        </div>

        {/* Layer Gain Slider + Depth Selector */}
        <div className="grid gap-4 border-y border-noir-wineLine/70 py-4 md:grid-cols-12">
          <div className="flex flex-col justify-center gap-1.5 md:col-span-6">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <label htmlFor="resnet-layer-gain" className="uppercase tracking-[0.14em] text-noir-secondary">
                Per-Layer Jacobian Gain <span className="normal-case">(α)</span>
              </label>
              <span className="tabular-nums text-noir-rose">α = {layerGain.toFixed(2)}</span>
            </div>
            <input
              id="resnet-layer-gain"
              type="range"
              min="0.45"
              max="0.95"
              step="0.01"
              value={layerGain}
              onChange={(e) => onLayerGainChange(parseFloat(e.target.value))}
              className="ub-range !h-8"
              aria-label="Layer Jacobian gain"
            />
          </div>

          <div className="flex flex-col justify-center gap-2 md:col-span-6 md:items-end">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-noir-secondary">
              Theoretical Network Depth (N Layers)
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Network depth selector">
              {DEPTH_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepth(d)}
                  aria-pressed={depth === d}
                  className="ub-btn !min-h-[34px] !px-3 !py-1 !text-[11px]"
                >
                  {d}L
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 7-Layer Live L0..L6 Gradient Bars + Deep Scaling Summary */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 border border-noir-wineLine/80 bg-noir-bg/65 p-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="ub-label">
                3D Graph Gradient Profile (L0 ← L6) · {skipEnabled ? 'Residual Skips ON' : 'Plain Network'}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-noir-secondary">
                Active vs. Reference
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 pt-2" aria-live="polite">
              {layerMetrics.map(({ spec, plain, residual, activeValue }) => {
                const activePct = Math.min(100, Math.round((activeValue / maxBar) * 100));
                const comparePct = Math.min(
                  100,
                  Math.round(((skipEnabled ? plain : residual) / maxBar) * 100),
                );
                return (
                  <div key={spec.index} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono text-[11px] tabular-nums text-noir-ivory">
                      {activeValue.toFixed(2)}
                    </span>
                    <div className="relative flex h-24 w-full items-end justify-center border border-noir-wineLine/70 bg-noir-deep px-1 pb-1">
                      {/* Reference ghost bar for comparison */}
                      <div
                        className="w-2/5 bg-noir-wineLine/60 transition-all duration-300"
                        style={{ height: `${Math.max(4, comparePct)}%` }}
                        aria-hidden
                      />
                      {/* Active bar */}
                      <div
                        className={`ml-0.5 w-3/5 transition-all duration-300 ${
                          skipEnabled ? 'bg-noir-rose' : 'bg-[#9FD4FF]/85'
                        }`}
                        style={{ height: `${Math.max(4, activePct)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-noir-secondary">
                      L{spec.index}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-px border border-noir-wineLine bg-noir-wineLine sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            <div className="flex flex-col justify-between bg-noir-bg/85 p-4">
              <span className="ub-label">
                Plain {depth}L Input Gradient <span className="normal-case">(α^{depth})</span>
              </span>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-noir-ivory">
                {formatNorm(plainDeepNorm)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-noir-secondary">
                {plainDeepNorm < 0.01
                  ? 'Signal attenuates exponentially across depth.'
                  : 'Shallow or high-gain regime preserves partial flow.'}
              </p>
            </div>

            <div className="flex flex-col justify-between bg-noir-deep/95 p-4">
              <span className="ub-label text-noir-rose">
                Residual {depth}L Identity Highway
              </span>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-noir-rose">
                ≥ 1.00
              </p>
              <p className="mt-1 font-mono text-[11px] text-noir-secondary">
                Additive shortcut preserves ∂L/∂x directly from output to L0.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
