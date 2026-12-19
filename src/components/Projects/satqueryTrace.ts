import {
  AGENT_PIPELINE_DATA,
  GEO_REGIONS_DATA,
  type GeoRegionData,
} from '@/scenes/SatelliteLab/data/satelliteLabData';
import type { SatelliteSensorMode } from '@/scenes/types';

export interface VqaPreset {
  regionId: string;
  label: string;
  code: string;
  query: string;
  coordsLabel: string;
}

export interface TraceStageLog {
  step: number;
  agentId: string;
  label: string;
  shortLabel: string;
  role: string;
  toolCall: string;
  inputs: string;
  outputs: string;
  payloadSummary: string;
  sensorMode: SatelliteSensorMode;
}

export interface SatqueryTracePlan {
  query: string;
  region: GeoRegionData;
  routingReason: string;
  targetSensorMode: SatelliteSensorMode;
  stages: TraceStageLog[];
}

const PRESET_SHORT_LABELS: Record<string, string> = {
  'roi-delta': 'Delta · Mangrove',
  'roi-urban': 'Metro · Urban',
  'roi-alpine': 'Highland · Glacial',
  'roi-agri': 'Agri-Plains · Canal',
};

export const VQA_PRESETS: VqaPreset[] = GEO_REGIONS_DATA.map((r) => ({
  regionId: r.id,
  label: PRESET_SHORT_LABELS[r.id] ?? r.name,
  code: r.code,
  query: r.naturalQuery.replace(/^"|"$/g, ''),
  coordsLabel: r.coordsLabel,
}));

const REGION_RULES: { regionId: string; keywords: RegExp; reason: string }[] = [
  {
    regionId: 'roi-urban',
    keywords: /\b(urban|metro|city|building|infra|infrastructure|road|reservoir|double-bounce)\b/i,
    reason: 'Urban infrastructure / reservoir keywords matched ROI-02 (12.97° N, 77.59° E).',
  },
  {
    regionId: 'roi-alpine',
    keywords: /\b(alpine|glacier|glacial|snow|mountain|ridge|highland|moraine|slope|drainage)\b/i,
    reason: 'High-altitude ridge / glacial keywords matched ROI-03 (32.24° N, 77.18° E).',
  },
  {
    regionId: 'roi-agri',
    keywords: /\b(agri|agricultural|crop|farm|canal|irrigation|irrigated|soil|field|parcel|chlorophyll)\b/i,
    reason: 'Cropland / canal network keywords matched ROI-04 (30.90° N, 75.85° E).',
  },
  {
    regionId: 'roi-delta',
    keywords: /\b(delta|mangrove|flood|river|estuary|estuarine|tidal|coast|coastal|wetland|sediment)\b/i,
    reason: 'Estuarine / tidal wetland keywords matched ROI-01 (21.95° N, 88.85° E).',
  },
];

function detectModalityPreference(query: string): { mode: SatelliteSensorMode; note: string } {
  const wantsSar = /\b(sar|radar|backscatter|cloud|specular|microwave|all-weather)\b/i.test(query);
  const wantsOptical = /\b(optical|rgb|nir|albedo|spectral|visible|vegetation)\b/i.test(query);

  if (wantsSar && !wantsOptical) {
    return {
      mode: 'split',
      note: 'SAR-primary cues paired with Optical reference in multimodal comparison view.',
    };
  }
  if (wantsOptical && !wantsSar) {
    return {
      mode: 'optical',
      note: 'Spectral VNIR / Optical keywords prioritized RGB-NIR band inspection.',
    };
  }
  return {
    mode: 'split',
    note: 'Dual-sensor fusion scheduled across Optical (VNIR) and C/L-Band SAR.',
  };
}

const TOOL_NAMES: Record<number, string> = {
  1: 'webgis.select_roi',
  2: 'fastapi.dispatch_envelope',
  3: 'planner.decompose_dag',
  4: 'registry.bind_tools',
  5: 'imgproc.extract_patches',
  6: 'vlm.infer_multimodal',
  7: 'xai.normalize_boxes',
  8: 'schema.build_result',
  9: 'trace.commit_audit',
  10: 'ui.render_evidence',
};

export function buildSatqueryTrace(
  rawQuery: string,
  forcedRegionId?: string,
): SatqueryTracePlan {
  const cleaned = rawQuery.trim();
  let region = forcedRegionId
    ? GEO_REGIONS_DATA.find((r) => r.id === forcedRegionId)
    : undefined;
  let routingReason = region
    ? `Preset ROI locked to ${region.code} (${region.coordsLabel}).`
    : '';

  if (!region) {
    const matched = REGION_RULES.find((rule) => rule.keywords.test(cleaned));
    const targetId = matched?.regionId ?? 'roi-delta';
    region = GEO_REGIONS_DATA.find((r) => r.id === targetId) ?? GEO_REGIONS_DATA[0];
    routingReason =
      matched?.reason ??
      `No region-specific token detected; defaulted to primary benchmark ${region.code}.`;
  }

  const query = cleaned || region.naturalQuery.replace(/^"|"$/g, '');
  const modality = detectModalityPreference(query);

  const stagePayloads: Record<number, { summary: string; mode: SatelliteSensorMode }> = {
    1: {
      summary: `Bound ROI ${region.code} (${region.coordsLabel}) from natural-language prompt.`,
      mode: 'optical',
    },
    2: {
      summary: `Validated GeoJSON envelope + modality flags (${modality.mode.toUpperCase()}) at FastAPI gateway.`,
      mode: 'optical',
    },
    3: {
      summary: `Decomposed query into VNIR crop, SAR backscatter mask, and cross-modal VQA grounding.`,
      mode: 'optical',
    },
    4: {
      summary: `Bound typed schema tools: crop_vnir_patch, sar_backscatter_mask, align_crs.`,
      mode: 'optical',
    },
    5: {
      summary: `Extracted Optical patch (seed #${region.tileSeed}) · ${region.landCoverBreakdown[0]?.label}.`,
      mode: 'optical',
    },
    6: {
      summary: `Evaluated SAR microwave return (${region.landCoverBreakdown[0]?.category}) in VLM adapter.`,
      mode: 'sar',
    },
    7: {
      summary: `Aligned ${region.evidenceBoxes.length} XAI attribution boxes (${region.evidenceBoxes.map((b) => b.modality).join(' + ')}).`,
      mode: modality.mode,
    },
    8: {
      summary: `Serialized typed JSON intelligence payload covering ${region.landCoverBreakdown.length} land-cover classes.`,
      mode: modality.mode,
    },
    9: {
      summary: `Committed deterministic 10-step provenance trace without external unverified claims.`,
      mode: modality.mode,
    },
    10: {
      summary: `Synchronized 3D globe focus + Optical/SAR explainability overlay for ${region.name}.`,
      mode: modality.mode,
    },
  };

  const stages: TraceStageLog[] = AGENT_PIPELINE_DATA.map((agent) => {
    const info = stagePayloads[agent.step];
    return {
      step: agent.step,
      agentId: agent.id,
      label: agent.label,
      shortLabel: agent.shortLabel,
      role: agent.role,
      toolCall: TOOL_NAMES[agent.step] ?? `agent.step_${agent.step}`,
      inputs: agent.inputs,
      outputs: agent.outputs,
      payloadSummary: info.summary,
      sensorMode: info.mode,
    };
  });

  return {
    query,
    region,
    routingReason: `${routingReason} ${modality.note}`,
    targetSensorMode: modality.mode,
    stages,
  };
}
