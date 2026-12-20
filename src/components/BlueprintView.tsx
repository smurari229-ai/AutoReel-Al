import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  DATABASE_SCHEMA_SQL,
  FEATURE_PRIORITY_MATRIX,
  PRD_CONTENT,
  RISKS_AND_SOLUTIONS,
  ROADMAP_PHASES,
  TECH_STACK_MATRIX,
  USER_FLOW_STEPS,
  VOICE_PIPELINE_STAGES,
} from '../data/blueprint';

type BlueprintSection =
  | 'prd'
  | 'flow'
  | 'priority'
  | 'stack'
  | 'voice'
  | 'schema'
  | 'pipeline'
  | 'risks'
  | 'roadmap';

const SECTIONS: { id: BlueprintSection; label: string }[] = [
  { id: 'prd', label: '01. PRD' },
  { id: 'flow', label: '02. User Flow' },
  { id: 'priority', label: '03. Priorities' },
  { id: 'stack', label: '04. Tech Stack' },
  { id: 'voice', label: '05. Voice Arch' },
  { id: 'schema', label: '06. DB Schema' },
  { id: 'pipeline', label: '07. AI Pipeline' },
  { id: 'risks', label: '08. Risks' },
  { id: 'roadmap', label: '09. Roadmap' },
];

export function BlueprintView() {
  const [active, setActive] = useState<BlueprintSection>('prd');
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'MVP' | 'Phase 2' | 'Phase 3'>('All');
  const [copiedSchema, setCopiedSchema] = useState(false);

  const filteredFeatures =
    phaseFilter === 'All'
      ? FEATURE_PRIORITY_MATRIX
      : FEATURE_PRIORITY_MATRIX.filter((f) => f.phase === phaseFilter);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(DATABASE_SCHEMA_SQL);
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-[#232C3D] pb-6">
        <div className="text-xs text-[#8F9BB0]">Topic2Video / AutoReel — Engineering Documentation</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#EDF1F7]">
          Production Architecture Blueprint
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#8F9BB0]">
          Complete product specification covering all nine deliverables: PRD, user flow, MVP/Phase 2/Phase 3 roadmap, tech stack rationale, voice system architecture, relational schema, AI rendering pipeline, risk mitigations, and execution timeline.
        </p>
      </div>

      {/* Horizontal Section Navigator */}
      <nav aria-label="Blueprint sections" className="mt-5 flex items-center gap-1.5 overflow-x-auto border-b border-[#232C3D] pb-3">
        {SECTIONS.map((sec) => {
          const selected = active === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActive(sec.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? 'bg-[#E05A2B] text-white'
                  : 'text-[#8F9BB0] hover:bg-[#121722] hover:text-[#EDF1F7]'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>

      {/* Content Viewport */}
      <div className="mt-8">
        {active === 'prd' && (
          <div className="space-y-10">
            <section>
              <h2 className="text-xl font-semibold text-[#EDF1F7]">Product Vision</h2>
              <p className="mt-3 max-w-4xl text-[15px] leading-relaxed text-[#8F9BB0]">
                {PRD_CONTENT.vision}
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-[#EDF1F7]">Target Personas & Pain Points</h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {PRD_CONTENT.targetUsers.map((u) => (
                  <div key={u.persona} className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                    <h3 className="text-base font-semibold text-[#EDF1F7]">{u.persona}</h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#8F9BB0]">
                      <span className="font-medium text-[#EDF1F7]">Friction: </span>
                      {u.pain}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#8F9BB0]">
                      <span className="font-medium text-[#F59E0B]">Outcome: </span>
                      {u.win}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-[#EDF1F7]">Success Metrics & Targets</h2>
              <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722]">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#232C3D] text-xs text-[#8F9BB0]">
                      <th className="px-4 py-3 font-medium">Metric</th>
                      <th className="px-4 py-3 font-medium">Target</th>
                      <th className="px-4 py-3 font-medium">Measurement Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232C3D]">
                    {PRD_CONTENT.coreKPIs.map((kpi) => (
                      <tr key={kpi.metric}>
                        <td className="px-4 py-3 font-medium text-[#EDF1F7]">{kpi.metric}</td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[#F59E0B]">
                          {kpi.target}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#8F9BB0]">{kpi.context}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-[#EDF1F7]">Non-Functional Guarantees</h2>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#8F9BB0]">
                {PRD_CONTENT.nonFunctional.map((item) => (
                  <li key={item} className="border-b border-[#232C3D]/60 pb-2.5">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {active === 'flow' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-[#EDF1F7]">End-to-End Creator User Flow</h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {USER_FLOW_STEPS.map((st) => (
                <div key={st.step} className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                  <div className="font-mono text-xs tabular-nums text-[#E05A2B]">Step {st.step}</div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#EDF1F7]">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#8F9BB0]">{st.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'priority' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-[#EDF1F7]">Feature Priority Matrix</h2>
              <div className="inline-flex items-center rounded-md bg-[#121722] p-1">
                {(['All', 'MVP', 'Phase 2', 'Phase 3'] as const).map((ph) => (
                  <button
                    key={ph}
                    type="button"
                    onClick={() => setPhaseFilter(ph)}
                    className={`cursor-pointer whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      phaseFilter === ph ? 'bg-[#232C3D] text-[#EDF1F7]' : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
                    }`}
                  >
                    {ph}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722]">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#232C3D] text-xs text-[#8F9BB0]">
                    <th className="px-4 py-3 font-medium">Feature</th>
                    <th className="px-4 py-3 font-medium">Phase</th>
                    <th className="px-4 py-3 font-medium">Domain</th>
                    <th className="px-4 py-3 font-medium">Effort</th>
                    <th className="px-4 py-3 font-medium">Engineering Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232C3D]">
                  {filteredFeatures.map((row) => (
                    <tr key={row.feature} className="hover:bg-[#171E2B]/60">
                      <td className="px-4 py-3 font-medium text-[#EDF1F7]">{row.feature}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#F59E0B]">{row.phase}</td>
                      <td className="px-4 py-3 text-xs text-[#8F9BB0]">{row.domain}</td>
                      <td className="px-4 py-3 text-xs text-[#8F9BB0]">{row.effort}</td>
                      <td className="px-4 py-3 text-xs text-[#8F9BB0]">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === 'stack' && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-[#EDF1F7]">Production Tech Stack & Justifications</h2>
            <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722]">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#232C3D] text-xs text-[#8F9BB0]">
                    <th className="px-4 py-3 font-medium">Layer</th>
                    <th className="px-4 py-3 font-medium">Primary Choice</th>
                    <th className="px-4 py-3 font-medium">Alternative / Fallback</th>
                    <th className="px-4 py-3 font-medium">Why It Wins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232C3D]">
                  {TECH_STACK_MATRIX.map((row) => (
                    <tr key={row.layer} className="align-top hover:bg-[#171E2B]/60">
                      <td className="px-4 py-3.5 font-medium text-[#EDF1F7]">{row.layer}</td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#F59E0B]">{row.primary}</td>
                      <td className="px-4 py-3.5 text-xs text-[#8F9BB0]">{row.alternative}</td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-[#8F9BB0]">{row.justification}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === 'voice' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-[#EDF1F7]">Voice System Architecture (Critical Subsystem)</h2>
              <p className="mt-2 max-w-3xl text-sm text-[#8F9BB0]">
                For faceless videos, audio carries 70%+ of viewer retention. AutoReel treats speech as a five-stage DSP & routing pipeline rather than a naive single API call.
              </p>
            </div>

            {/* Clean inline SVG Voice Pipeline Diagram */}
            <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722] p-6">
              <svg viewBox="0 0 980 130" className="min-w-[780px] w-full" role="img" aria-label="Voice pipeline architecture diagram">
                {[
                  { x: 10, label: 'V1. Preprocessor', sub: 'Hinglish · Pauses · Cues' },
                  { x: 206, label: 'V2. TTS Router', sub: '11Labs / Cartesia / Gemini' },
                  { x: 402, label: 'V3. Consistency', sub: 'Seed + Request Chain' },
                  { x: 598, label: 'V4. Alignment', sub: 'WhisperX Word ms' },
                  { x: 794, label: 'V5. DSP + Mix', sub: '-14 LUFS · -12dB Duck' },
                ].map((node, i) => (
                  <g key={node.label}>
                    <rect
                      x={node.x}
                      y={22}
                      width={170}
                      height={84}
                      rx={8}
                      fill="#0B0E14"
                      stroke={i === 1 ? '#E05A2B' : '#232C3D'}
                      strokeWidth={1.5}
                    />
                    <text x={node.x + 85} y={56} textAnchor="middle" fill="#EDF1F7" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                      {node.label}
                    </text>
                    <text x={node.x + 85} y={80} textAnchor="middle" fill="#8F9BB0" fontSize="11" fontFamily="JetBrains Mono, monospace">
                      {node.sub}
                    </text>
                    {i < 4 && (
                      <line
                        x1={node.x + 170}
                        y1={64}
                        x2={node.x + 196}
                        y2={64}
                        stroke="#E05A2B"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {VOICE_PIPELINE_STAGES.map((stage) => (
                <div key={stage.code} className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                  <div className="font-mono text-xs text-[#E05A2B]">{stage.code}</div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#EDF1F7]">{stage.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#8F9BB0]">{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'schema' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#EDF1F7]">PostgreSQL Relational Schema Overview</h2>
                <p className="mt-1 text-xs text-[#8F9BB0]">
                  Supports ACID credit holds, scene-level re-renders, multi-provider voice profiles, and millisecond caption JSON.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#232C3D] bg-[#121722] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
              >
                {copiedSchema ? <Check className="h-3.5 w-3.5 text-[#F59E0B]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedSchema ? 'Copied SQL' : 'Copy SQL DDL'}
              </button>
            </div>

            <pre className="max-h-[580px] overflow-auto rounded-xl border border-[#232C3D] bg-[#06080B] p-5 font-mono text-xs leading-relaxed text-[#CBD5E1]">
              <code>{DATABASE_SCHEMA_SQL}</code>
            </pre>
          </div>
        )}

        {active === 'pipeline' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#EDF1F7]">Distributed AI Video Pipeline Architecture</h2>
              <p className="mt-2 max-w-3xl text-sm text-[#8F9BB0]">
                Decoupled fan-out/fan-in worker topology ensures editing one sentence or regenerating one frame never re-bills the rest of the video.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722] p-6">
              <svg viewBox="0 0 980 280" className="min-w-[820px] w-full" role="img" aria-label="AI video generation pipeline diagram">
                {/* Input */}
                <rect x={16} y={98} width={140} height={84} rx={8} fill="#0B0E14" stroke="#232C3D" strokeWidth={1.5} />
                <text x={86} y={133} textAnchor="middle" fill="#EDF1F7" fontSize="13" fontWeight="600">Client Brief</text>
                <text x={86} y={155} textAnchor="middle" fill="#8F9BB0" fontSize="11" fontFamily="JetBrains Mono, monospace">Next.js + Hook</text>

                {/* Orchestrator */}
                <line x1={156} y1={140} x2={196} y2={140} stroke="#E05A2B" strokeWidth={1.5} />
                <rect x={196} y={98} width={154} height={84} rx={8} fill="#0B0E14" stroke="#E05A2B" strokeWidth={1.5} />
                <text x={273} y={133} textAnchor="middle" fill="#EDF1F7" fontSize="13" fontWeight="600">Queue + Script</text>
                <text x={273} y={155} textAnchor="middle" fill="#8F9BB0" fontSize="11" fontFamily="JetBrains Mono, monospace">BullMQ / LLM JSON</text>

                {/* Fan-out lines */}
                <path d="M350 140 L392 140 L392 52 L420 52" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />
                <path d="M350 140 L420 140" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />
                <path d="M350 140 L392 140 L392 228 L420 228" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />

                {/* 3 Parallel Workers */}
                <rect x={420} y={18} width={186} height={68} rx={8} fill="#0B0E14" stroke="#232C3D" strokeWidth={1.5} />
                <text x={513} y={48} textAnchor="middle" fill="#EDF1F7" fontSize="12.5" fontWeight="600">Voice + Alignment</text>
                <text x={513} y={68} textAnchor="middle" fill="#8F9BB0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">TTS → WAV → WhisperX</text>

                <rect x={420} y={106} width={186} height={68} rx={8} fill="#0B0E14" stroke="#232C3D" strokeWidth={1.5} />
                <text x={513} y={136} textAnchor="middle" fill="#EDF1F7" fontSize="12.5" fontWeight="600">Visual Generator</text>
                <text x={513} y={156} textAnchor="middle" fill="#8F9BB0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">Seed-locked + IP-Adapter</text>

                <rect x={420} y={194} width={186} height={68} rx={8} fill="#0B0E14" stroke="#232C3D" strokeWidth={1.5} />
                <text x={513} y={224} textAnchor="middle" fill="#EDF1F7" fontSize="12.5" fontWeight="600">Music & Ducking</text>
                <text x={513} y={244} textAnchor="middle" fill="#8F9BB0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">Stem + Sidechain Curve</text>

                {/* Fan-in lines */}
                <path d="M606 52 L636 52 L636 140 L664 140" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />
                <path d="M606 140 L664 140" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />
                <path d="M606 228 L636 228 L636 140 L664 140" fill="none" stroke="#8F9BB0" strokeWidth={1.2} />

                {/* Assembly */}
                <rect x={664} y={98} width={150} height={84} rx={8} fill="#0B0E14" stroke="#E05A2B" strokeWidth={1.5} />
                <text x={739} y={133} textAnchor="middle" fill="#EDF1F7" fontSize="13" fontWeight="600">Mux & Render</text>
                <text x={739} y={155} textAnchor="middle" fill="#8F9BB0" fontSize="11" fontFamily="JetBrains Mono, monospace">Remotion + FFmpeg</text>

                {/* Output */}
                <line x1={814} y1={140} x2={844} y2={140} stroke="#E05A2B" strokeWidth={1.5} />
                <rect x={844} y={98} width={120} height={84} rx={8} fill="#0B0E14" stroke="#232C3D" strokeWidth={1.5} />
                <text x={904} y={133} textAnchor="middle" fill="#EDF1F7" fontSize="13" fontWeight="600">R2 CDN</text>
                <text x={904} y={155} textAnchor="middle" fill="#8F9BB0" fontSize="11" fontFamily="JetBrains Mono, monospace">MP4 / SRT / PNG</text>
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                <h3 className="text-sm font-semibold text-[#EDF1F7]">FFmpeg Sidechain Ducking</h3>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#8F9BB0]">
                  sidechaincompress=threshold=0.05:ratio=6:attack=40:release=320
                </p>
                <p className="mt-2 text-xs text-[#8F9BB0]">
                  Drops background music cleanly in 40 ms when narration starts and lifts smoothly during pauses.
                </p>
              </div>
              <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                <h3 className="text-sm font-semibold text-[#EDF1F7]">Cache Key Strategy</h3>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#8F9BB0]">
                  sha256(narration + voice_id + speed + emotion)
                </p>
                <p className="mt-2 text-xs text-[#8F9BB0]">
                  Re-rendering a full 60s project after changing 1 word only calls TTS for that single changed scene.
                </p>
              </div>
              <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-5">
                <h3 className="text-sm font-semibold text-[#EDF1F7]">Loudness Mastering</h3>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#8F9BB0]">
                  loudnorm=I=-14:TP=-1.5:LRA=11
                </p>
                <p className="mt-2 text-xs text-[#8F9BB0]">
                  Meets YouTube, Instagram Reels, and Spotify target loudness with zero clipping or harsh peaks.
                </p>
              </div>
            </div>
          </div>
        )}

        {active === 'risks' && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-[#EDF1F7]">Risks, Challenges & Engineering Mitigations</h2>
            <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722]">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#232C3D] text-xs text-[#8F9BB0]">
                    <th className="px-4 py-3 font-medium">Risk</th>
                    <th className="px-4 py-3 font-medium">Severity</th>
                    <th className="px-4 py-3 font-medium">Product Impact</th>
                    <th className="px-4 py-3 font-medium">Concrete Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232C3D]">
                  {RISKS_AND_SOLUTIONS.map((r) => (
                    <tr key={r.risk} className="align-top hover:bg-[#171E2B]/60">
                      <td className="px-4 py-3.5 font-medium text-[#EDF1F7]">{r.risk}</td>
                      <td className={`px-4 py-3.5 font-mono text-xs font-medium ${r.severity === 'High' ? 'text-[#FCA5A5]' : 'text-[#F59E0B]'}`}>
                        {r.severity}
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-[#8F9BB0]">{r.impact}</td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-[#CBD5E1]">{r.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === 'roadmap' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-[#EDF1F7]">Execution Roadmap (MVP → Scale)</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {ROADMAP_PHASES.map((phase) => (
                <div key={phase.label} className="rounded-xl border border-[#232C3D] bg-[#121722] p-6">
                  <div className="font-mono text-xs text-[#E05A2B]">{phase.window}</div>
                  <h3 className="mt-1.5 text-lg font-semibold text-[#EDF1F7]">{phase.label}</h3>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#8F9BB0]">
                    {phase.goals.map((g) => (
                      <li key={g} className="border-t border-[#232C3D]/70 pt-2.5">
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
