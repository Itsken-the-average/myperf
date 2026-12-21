// My IPCR (Employee and Chairperson): upload evidence per task, then submit.
// Evidence can be attached any time the IPCR is open. Submitting still needs OME approval. MyPerf saves the upload time.
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Paperclip,
  Undo2,
  Upload,
} from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import {
  addEvidence,
  removeEvidence,
  setActual,
  setDoneNoEvidence,
  submitIpcr,
} from "../../store/actions";
import {
  ipcrFormOf,
  ipcrTasksOf,
  isDone,
  nameOf,
  officeByCode,
  raterOf,
} from "../../store/selectors";
import { SECTIONS, type FileRef, type IpcrTask } from "../../data/types";
import { daysLeft, fmtDate, fmtDateTime, timingLabel } from "../../lib/format";
import { adjectival, avgOf, f2, isGraded, totalOf } from "../../lib/rating";
import { ipcrGrid, ipcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import {
  Button,
  Card,
  Cols,
  Empty,
  Menu,
  MenuItem,
  PageHeader,
  Pill,
  Steps,
  TableWrap,
  td,
  th,
} from "../../components/ui";
import { EvidenceButton } from "../../components/EvidenceButton";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";
import { UploadModal } from "../../components/UploadModal";
import { FilePreview } from "../../components/FilePreview";

export default function MyIpcr() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  const [uploadTask, setUploadTask] = useState<IpcrTask | null>(null);
  const [preview, setPreview] = useState<{
    file: FileRef;
    deadline: string;
  } | null>(null);
  const tasks = ipcrTasksOf(state, me.id);
  const form = ipcrFormOf(state, me.id);
  const office = officeByCode(state, me.office);
  const rater = raterOf(state, me.id);
  const open = form.status === "open";
  const approved = !!form.approvedByOme;
  const done = tasks.filter(isDone).length;
  const withFiles = tasks.filter((t) => t.evidence.length > 0).length;
  const graded = tasks.filter((t) => isGraded(t.grade)).length;
  const showGrades = form.status !== "open";
  const total = totalOf(tasks);
  const liveTask = uploadTask
    ? tasks.find((t) => t.id === uploadTask.id) ?? uploadTask
    : null;

  if (tasks.length === 0) {
    return (
      <>
        <PageHeader title="My IPCR" />
        <Empty
          icon={<ClipboardList className="h-8 w-8" />}
          title="No tasks yet"
          text="Tasks appear here when your Chairperson or Head of Office sends them."
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="My IPCR"
        sub={`1st Half 2027 (January to June) · ${me.position}${
          me.dept ? `, ${me.dept}` : ""
        } · ${office?.name}`}
        right={
          <>
            <Steps
              steps={[
                {
                  label: approved ? "Approved" : "Waiting for approval",
                  done: approved,
                },
                {
                  label: form.status !== "open" ? "Submitted" : "To submit",
                  done: form.status !== "open",
                  date: form.submittedAt
                    ? fmtDate(form.submittedAt)
                    : undefined,
                },
                {
                  label: form.status === "graded" ? "Graded" : "To be graded",
                  done: form.status === "graded",
                  date: form.gradedAt ? fmtDate(form.gradedAt) : undefined,
                },
              ]}
            />
            <ViewSwitch view={view} onChange={setView} />
            <PrintMenu
              form="IPCR"
              onExcel={() =>
                downloadXlsx(
                  ipcrFile(state, me.id),
                  ipcrGrid(state, me.id, form.status === "graded")
                )
              }
            />
          </>
        }
      />

      {view === "excel" ? (
        <SheetView grid={ipcrGrid(state, me.id, form.status === "graded")} />
      ) : (
        <div className="print-area mb-4 flex max-h-[calc(100vh-300px)] min-h-[320px] flex-col gap-5 overflow-y-auto pr-1">
          {SECTIONS.map((sec) => {
            const rows = tasks.filter((t) => t.section === sec.key);
            if (!rows.length) return null;
            return (
              <div key={sec.key}>
                <h2 className="mb-2 text-[15px] font-bold">
                  {sec.label} · {sec.weight}%
                </h2>
                <TableWrap>
                  <table className="w-full min-w-[860px] table-fixed">
                    <Cols
                      w={
                        showGrades
                          ? [27, 15, 8, 8, 7, 12, 5, 5, 5, 8]
                          : [32, 18, 9, 12, 8, 21]
                      }
                    />
                    <thead>
                      <tr>
                        <th className={th}>Task</th>
                        <th className={th}>Measure</th>
                        <th className={th}>Target</th>
                        <th className={th}>Actual</th>
                        <th className={th}>Weight</th>
                        {showGrades ? (
                          <>
                            <th className={th}>Evidence</th>
                            <th className={th}>Q</th>
                            <th className={th}>E</th>
                            <th className={th}>T</th>
                            <th className={th}>A</th>
                          </>
                        ) : (
                          <th className={th}>Evidence</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((t) => (
                        <tr key={t.id}>
                          <td className={`${td} break-words`}>
                            <div className="font-semibold">{t.task}</div>
                            <div className="text-xs text-slate-500">
                              From {nameOf(state, t.fromId)} · due{" "}
                              {fmtDate(t.deadline + "T00:00:00")}
                            </div>
                          </td>
                          <td className={td}>{t.measure}</td>
                          <td className={`${td} font-bold`}>{t.target}</td>
                          <td className={td}>
                            {open ? (
                              <input
                                aria-label={`Actual for ${t.task}`}
                                value={t.actual}
                                onChange={(e) =>
                                  update((d) =>
                                    setActual(d, t.id, e.target.value)
                                  )
                                }
                                placeholder="Enter actual"
                                className="h-9 w-full max-w-[110px] rounded-md border border-slate-300 px-2 text-[13px] outline-none placeholder:text-slate-400 focus:border-brand-500"
                              />
                            ) : (
                              t.actual || "—"
                            )}
                          </td>
                          <td className={td}>{t.weight}%</td>
                          <td className={td}>
                            <div className="flex items-center gap-1.5">
                              {/* Like Google Classroom: one button, then pick "Upload file" or "Mark as done" (no file needed). */}
                              {open && (
                                <Menu
                                  align="left"
                                  button={(isOpen, toggle) => (
                                    <button
                                      type="button"
                                      onClick={toggle}
                                      aria-haspopup="menu"
                                      aria-expanded={isOpen}
                                      aria-label={`Add work for ${t.task}`}
                                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-50 disabled:opacity-40 ${
                                        isOpen
                                          ? "border-brand-600 bg-brand-50 text-brand-700"
                                          : "border-slate-300"
                                      }`}
                                    >
                                      <Upload className="h-4 w-4" />
                                    </button>
                                  )}
                                >
                                  {(close) => (
                                    <>
                                      <MenuItem
                                        icon={<Paperclip className="h-4 w-4" />}
                                        title="Upload file"
                                        sub="Attach the evidence, then submit"
                                        onClick={() => {
                                          close();
                                          setUploadTask(t);
                                        }}
                                      />
                                      {t.done ? (
                                        <MenuItem
                                          icon={<Undo2 className="h-4 w-4" />}
                                          title="Unmark as done"
                                          onClick={() => {
                                            close();
                                            update((d) =>
                                              setDoneNoEvidence(d, t.id, false)
                                            );
                                          }}
                                        />
                                      ) : (
                                        <MenuItem
                                          icon={
                                            <CheckCircle2 className="h-4 w-4" />
                                          }
                                          title="Mark as done"
                                          sub="No file needed"
                                          onClick={() => {
                                            close();
                                            update((d) =>
                                              setDoneNoEvidence(d, t.id, true)
                                            );
                                          }}
                                        />
                                      )}
                                    </>
                                  )}
                                </Menu>
                              )}
                              {t.evidence.length > 0 && (
                                <EvidenceButton
                                  files={t.evidence}
                                  note={(f) =>
                                    timingLabel(f.uploadedAt, t.deadline)
                                  }
                                  onOpen={(f) =>
                                    setPreview({
                                      file: f,
                                      deadline: t.deadline,
                                    })
                                  }
                                  onRemove={
                                    open
                                      ? (f) =>
                                          update((d) =>
                                            removeEvidence(d, t.id, f.id)
                                          )
                                      : undefined
                                  }
                                />
                              )}
                              {t.done && t.evidence.length === 0 && (
                                <Pill tone="green">
                                  <Check className="mr-0.5 inline h-3 w-3" />
                                  Done
                                </Pill>
                              )}
                              {!isDone(t) && !open && (
                                <span className="text-xs text-slate-500">
                                  None
                                </span>
                              )}
                            </div>
                            {t.evidence.length > 0 && (
                              <div className="mt-1 text-[11px] text-slate-500">
                                Last upload{" "}
                                {fmtDateTime(
                                  t.evidence[t.evidence.length - 1].uploadedAt
                                )}{" "}
                                ·{" "}
                                {timingLabel(
                                  t.evidence[t.evidence.length - 1].uploadedAt,
                                  t.deadline
                                )}
                              </div>
                            )}
                          </td>
                          {showGrades && (
                            <>
                              <td className={td}>{t.grade.q ?? "—"}</td>
                              <td className={td}>{t.grade.e ?? "—"}</td>
                              <td className={td}>{t.grade.t ?? "—"}</td>
                              <td className={`${td} font-semibold`}>
                                {f2(avgOf(t.grade))}
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <Card className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold">
              {done === tasks.length
                ? `All ${tasks.length} tasks are done`
                : `${done} of ${tasks.length} tasks are done`}{" "}
              ({withFiles} with evidence, {done - withFiles} done with no
              evidence)
            </div>
            <div className="text-xs text-slate-500">
              Deadline {fmtDate(state.deadlines.ipcr + "T00:00:00")} ·{" "}
              {daysLeft(state.deadlines.ipcr)}. Submitting starts the rating by{" "}
              {rater?.name}. MyPerf saves the date and time.
            </div>
          </div>
          <Button
            variant="primary"
            disabled={done < tasks.length || !approved}
            onClick={() => {
              update((d) => submitIpcr(d, me.id));
              toast(`IPCR submitted to ${rater?.name}.`);
            }}
          >
            Submit IPCR
          </Button>
        </Card>
      )}
      {form.status === "submitted" && (
        <Card className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold">
              Submitted {fmtDateTime(form.submittedAt)}
            </div>
            <div className="text-xs text-slate-500">
              {rater?.name} has graded {graded} of {tasks.length} tasks so far.
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Total so far</div>
            <div className="text-xl font-bold">{f2(total)}</div>
          </div>
        </Card>
      )}
      <Card className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold">Rating</div>
          <div className="text-xs text-slate-500">
            {form.status === "graded"
              ? `Graded by ${rater?.name} on ${fmtDate(form.gradedAt)}`
              : `Shows here after ${rater?.name} grades your IPCR.`}
          </div>
        </div>
        <div className="flex items-center gap-6 text-[13px]">
          <span>
            Total overall rating:{" "}
            <b>{form.status === "graded" ? f2(total) : "—"}</b>
          </span>
          <span>
            Adjectival rating:{" "}
            <b>{form.status === "graded" ? adjectival(total) : "—"}</b>
          </span>
          {form.status === "graded" && me.role === "employee" && (
            <Link to="/employee/graded">
              <Button size="sm" variant="primary">
                Open Graded IPCR
              </Button>
            </Link>
          )}
        </div>
      </Card>

      {liveTask && (
        <UploadModal
          open
          onClose={() => setUploadTask(null)}
          title={liveTask.task}
          meta={`${liveTask.measure} · Target ${liveTask.target} · ${liveTask.section}`}
          deadline={liveTask.deadline}
          byId={me.id}
          existing={liveTask.evidence}
          onRemove={(fid) => update((d) => removeEvidence(d, liveTask.id, fid))}
          onDone={(files) => {
            if (files.length) {
              update((d) => addEvidence(d, liveTask.id, files));
              toast(`${files.length} file(s) uploaded.`);
            }
          }}
        />
      )}
      <FilePreview
        file={preview?.file ?? null}
        deadline={preview?.deadline}
        onClose={() => setPreview(null)}
      />
    </>
  );
}
