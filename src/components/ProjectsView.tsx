import { FolderOpen, Trash2 } from 'lucide-react';
import { CreditTransaction, VideoProject } from '../types';
import { formatTimecode } from '../utils/audio';

interface ProjectsViewProps {
  projects: VideoProject[];
  activeProjectId: string;
  credits: number;
  transactions: CreditTransaction[];
  onOpenProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onNewVideo: () => void;
}

export function ProjectsView({
  projects,
  activeProjectId,
  credits,
  transactions,
  onOpenProject,
  onDeleteProject,
  onNewVideo,
}: ProjectsViewProps) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232C3D] pb-6">
        <div>
          <div className="text-xs text-[#8F9BB0]">Workspace Library</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#EDF1F7]">
            Projects & Demo Credit Ledger
          </h1>
          <p className="mt-2 text-sm text-[#8F9BB0]">
            Reopen any saved video project, continue scene editing, or review demo-credit activity. This is local-only bookkeeping, not a payment balance or API quota.
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs text-[#8F9BB0]">Demo Credits (stored on this device)</div>
          <div className="mt-0.5 font-mono text-3xl font-semibold tabular-nums text-[#EDF1F7]">
            {credits}
          </div>
        </div>
      </div>

      {/* Saved Projects Grid */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#EDF1F7]">01. Project History ({projects.length})</h2>
          <button
            type="button"
            onClick={onNewVideo}
            className="cursor-pointer text-xs font-medium text-[#E05A2B] hover:underline"
          >
            Create another video
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-12 text-center">
            <p className="text-sm text-[#8F9BB0]">No saved video projects yet.</p>
            <button
              type="button"
              onClick={onNewVideo}
              className="mt-4 cursor-pointer rounded-md bg-[#E05A2B] px-4 py-2 text-sm font-semibold text-white"
            >
              Create First Video
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => {
              const duration = proj.scenes.reduce((sum, s) => sum + (s.audioDurationSec || s.durationSec), 0);
              const isCurrent = proj.id === activeProjectId;
              return (
                <article
                  key={proj.id}
                  className={`flex flex-col overflow-hidden rounded-xl border transition-colors ${
                    isCurrent ? 'border-[#E05A2B] bg-[#171E2B]' : 'border-[#232C3D] bg-[#121722]'
                  }`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B0E14]">
                    <img
                      src={proj.scenes[0]?.visualUrl}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-[#8F9BB0]">
                      <span>{proj.input.style}</span>
                      <span aria-hidden="true">·</span>
                      <span>{proj.input.language}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatTimecode(duration)}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-[#EDF1F7]">{proj.title}</h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#8F9BB0]">
                      {proj.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#232C3D] pt-3">
                      <span className="font-mono text-xs tabular-nums text-[#8F9BB0]">
                        {proj.scenes.length} scenes · {proj.creditsUsed} credits
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProject(proj.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#232C3D] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#E05A2B] hover:text-white"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          Open
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Delete ${proj.title}`}
                            onClick={() => onDeleteProject(proj.id)}
                            className="cursor-pointer rounded-md p-1.5 text-[#5D697E] transition-colors hover:bg-[#171E2B] hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Credit Transactions Table */}
      <section className="mt-12 border-t border-[#232C3D] pt-8">
        <h2 className="mb-4 text-base font-semibold text-[#EDF1F7]">02. Demo Credit Activity</h2>
        <div className="overflow-x-auto rounded-xl border border-[#232C3D] bg-[#121722]">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#232C3D] text-xs text-[#8F9BB0]">
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 text-right font-medium">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232C3D]">
              {transactions.map((tx) => (
                <tr key={tx.id} className="transition-colors hover:bg-[#171E2B]/70">
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#8F9BB0]">
                    {new Date(tx.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-[#EDF1F7]">{tx.label}</td>
                  <td className="px-4 py-3 text-[#8F9BB0]">{tx.projectTitle}</td>
                  <td
                    className={`px-4 py-3 text-right font-mono text-xs font-medium tabular-nums ${
                      tx.delta >= 0 ? 'text-[#86EFAC]' : 'text-[#EDF1F7]'
                    }`}
                  >
                    {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
