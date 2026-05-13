import { useState, useEffect } from "react";

// ── DATA ─────────────────────────────────────────────────────────────────────

const FMS = ["Katlego", "Palesa"];

const FM_HOURLY = [
  { id: "dials", label: "Dials on track" },
  { id: "leads", label: "No lead distribution issues" },
  { id: "energy", label: "Floor energy good" },
  { id: "issues", label: "No outstanding problems" },
  { id: "crm", label: "CRM compliance checked" },
];

const FM_WEEKLY = [
  { id: "w_coaching", label: "Weekly coaching session done" },
  { id: "w_perf", label: "Performance reports reviewed" },
  { id: "w_walk", label: "Floor walkabout completed" },
  { id: "w_hr", label: "HR / escalation issues addressed" },
];

const IT_DAILY = [
  { id: "it_tickets", label: "Check system tickets" },
  { id: "it_dialler", label: "Check diallers for spam" },
  { id: "it_ws", label: "Verify agent workstations" },
  { id: "it_logins", label: "Confirm new users can log in" },
  { id: "it_unres", label: "No unresolved issues from previous day" },
  { id: "it_crm", label: "CRM user management" },
  { id: "it_support", label: "Technical support provided" },
  { id: "it_conn", label: "Connectivity monitored" },
  { id: "it_eod", label: "Unresolved tickets documented" },
  { id: "it_backup", label: "Data backed up if required" },
  { id: "it_prep", label: "Systems prepared for tomorrow" },
];

const IT_SPAM = [
  { id: "spam_am", label: "Morning spam check — VoIP" },
  { id: "spam_pm", label: "Afternoon spam check — VoIP" },
];

const IT_WEEKLY = [
  { id: "it_ww", label: "Floor walkabout — all departments" },
  { id: "it_wcm", label: "CRM maintenance audit" },
  { id: "it_won", label: "New agent onboarding verified" },
  { id: "it_woff", label: "Departing agent offboarding confirmed" },
  { id: "it_wcy", label: "Cybersecurity awareness check" },
];

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];

// ── HELPERS ───────────────────────────────────────────────────────────────────

function todayKey() { return new Date().toISOString().slice(0, 10); }
function weekKey() {
  const d = new Date(), day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.getFullYear(), d.getMonth(), diff).toISOString().slice(0, 10);
}
function hLabel(h) {
  const s = h >= 12 ? "PM" : "AM", d = h > 12 ? h - 12 : h;
  return `${d}:00 ${s}`;
}
function nowTs() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
function nowDt() {
  return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + nowTs();
}
function statusColor(p) { return p >= 80 ? "#22c55e" : p >= 50 ? "#f59e0b" : "#ef4444"; }
function dateLabel() {
  return new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// ── STORAGE KEY BUILDERS ──────────────────────────────────────────────────────

function fmHKey(fm, h, tid) { return `${todayKey()}_fm_${fm}_${h}_${tid}`; }
function fmWKey(fm, tid) { return `${weekKey()}_fm_${fm}_${tid}`; }
function itDKey(tid) { return `${todayKey()}_it_${tid}`; }
function itWKey(tid) { return `${weekKey()}_it_${tid}`; }

// ── SHARED TASK ROW ───────────────────────────────────────────────────────────

function TaskRow({ label, done, timestamp, canTap, onTap, accent = "#22c55e" }) {
  return (
    <div onClick={canTap ? onTap : undefined} style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "10px 14px",
      borderBottom: "1px solid #1e1e2e",
      background: done ? "#052e1618" : "transparent",
      cursor: canTap ? "pointer" : "default",
      transition: "background 0.1s",
    }}>
      <div style={{
        width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
        background: done ? accent + "33" : "#1a1a2e",
        border: `1.5px solid ${done ? accent : "#333"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, color: accent,
      }}>
        {done ? "✓" : ""}
      </div>
      <span style={{ flex: 1, fontSize: 13, color: done ? accent : "#ccc" }}>{label}</span>
      {done && timestamp
        ? <span style={{ fontSize: 11, color: accent }}>{timestamp}</span>
        : canTap
          ? <span style={{ fontSize: 10, color: accent, border: `1px solid ${accent}44`, borderRadius: 6, padding: "2px 8px" }}>TAP</span>
          : null}
    </div>
  );
}

// ── CONFIRM MODAL ─────────────────────────────────────────────────────────────

function Modal({ title, subtitle, onConfirm, onCancel }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999,
    }}>
      <div style={{
        background: "#0d1b2a", border: "1px solid #b8960c",
        borderRadius: 16, padding: 24, width: 300, maxWidth: "90vw",
      }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#fff", marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 13, color: "#aaa", marginBottom: 22 }}>{subtitle}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: 10, background: "none", border: "1px solid #333",
            borderRadius: 10, color: "#888", fontSize: 13, cursor: "pointer", fontFamily: "Inter, sans-serif",
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            flex: 2, padding: 10, background: "#16a34a", border: "none",
            borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Inter, sans-serif",
          }}>✓ Confirm Done</button>
        </div>
      </div>
    </div>
  );
}

// ── TOAST ─────────────────────────────────────────────────────────────────────

function Toast({ msg }) {
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      background: "#052e16", border: "1px solid #16a34a",
      borderRadius: 10, padding: "10px 20px",
      color: "#4ade80", fontSize: 13, zIndex: 1000,
      whiteSpace: "nowrap", pointerEvents: "none",
      animation: "fadeIn 0.2s ease",
    }}>{msg}</div>
  );
}

// ── SCORE HEADER ──────────────────────────────────────────────────────────────

function ScoreHeader({ title, subtitle, score, accent = "#b8960c" }) {
  const col = statusColor(score);
  return (
    <div style={{
      background: "#0d1b2a", borderBottom: "2px solid #b8960c",
      padding: "16px 20px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 3, color: "#b8960c", textTransform: "uppercase", marginBottom: 2 }}>
            Conversion Sales Bible
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#fff" }}>{title}</div>
          <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{subtitle}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: col }}>{score}%</div>
          <div style={{ fontSize: 10, color: "#888", letterSpacing: 2, textTransform: "uppercase" }}>Compliance</div>
          <div style={{ height: 3, background: "#1a1a2e", borderRadius: 2, marginTop: 6, width: 80, marginLeft: "auto" }}>
            <div style={{ height: "100%", width: `${score}%`, background: col, borderRadius: 2, transition: "width 0.5s" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FM DASHBOARD ──────────────────────────────────────────────────────────────

function FMDashboard({ checks, onCheck }) {
  const [selectedFM, setSelectedFM] = useState("Katlego");
  const [subTab, setSubTab] = useState("hourly");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const now = new Date().getHours();

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 2500); return () => clearTimeout(t); }
  }, [toast]);

  function getFMScore(fm) {
    let total = 0, done = 0;
    HOURS.forEach(h => {
      if (h <= now) FM_HOURLY.forEach(t => { total++; if (checks[fmHKey(fm, h, t.id)]) done++; });
    });
    FM_WEEKLY.forEach(t => { total++; if (checks[fmWKey(fm, t.id)]) done++; });
    return total === 0 ? 0 : Math.round(done / total * 100);
  }

  const overallScore = Math.round(FMS.reduce((a, fm) => {
    let total = 0, done = 0;
    HOURS.forEach(h => { if (h <= now) FM_HOURLY.forEach(t => { total++; if (checks[fmHKey(fm, h, t.id)]) done++; }); });
    return a + (total === 0 ? 0 : done / total * 100);
  }, 0) / FMS.length);

  function confirmCheck() {
    if (!modal) return;
    const ts = modal.weekly ? nowDt() : nowTs();
    onCheck(modal.key, ts);
    setToast(`✓ ${modal.fm} checked in`);
    setModal(null);
  }

  return (
    <div style={{ flex: 1, overflow: "auto", background: "#0a0a0f" }}>
      <ScoreHeader title="Floor Manager Accountability" subtitle={dateLabel()} score={overallScore} />

      {/* FM selector cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "14px 16px 4px" }}>
        {FMS.map(fm => {
          const s = getFMScore(fm);
          const col = statusColor(s);
          return (
            <div key={fm} onClick={() => setSelectedFM(fm)} style={{
              background: selectedFM === fm ? "#0d1b2a" : "#0f0f1a",
              border: `1px solid ${selectedFM === fm ? "#b8960c" : "#1e1e2e"}`,
              borderRadius: 12, padding: 14, cursor: "pointer",
            }}>
              <div style={{ fontSize: 10, color: "#888", letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>Floor Manager</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#fff", marginBottom: 8 }}>{fm}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: col }} />
                <span style={{ fontSize: 22, fontWeight: 700, color: col }}>{s}%</span>
              </div>
              <div style={{ height: 3, background: "#1a1a2e", borderRadius: 2, marginTop: 8 }}>
                <div style={{ height: "100%", width: `${s}%`, background: col, borderRadius: 2 }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sub tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #1e1e2e", margin: "8px 16px 0" }}>
        {["hourly", "weekly"].map(t => (
          <button key={t} onClick={() => setSubTab(t)} style={{
            flex: 1, padding: "10px 0", background: "none", border: "none",
            borderBottom: `2px solid ${subTab === t ? "#b8960c" : "transparent"}`,
            color: subTab === t ? "#b8960c" : "#666",
            fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "Inter, sans-serif",
          }}>{t === "hourly" ? "⏱ Hourly" : "📅 Weekly"}</button>
        ))}
      </div>

      <div style={{ padding: "12px 16px 80px" }}>
        {subTab === "hourly" && HOURS.map(h => {
          const isPast = h <= now, isCurrent = h === now;
          const doneCount = FM_HOURLY.filter(t => checks[fmHKey(selectedFM, h, t.id)]).length;
          const allDone = doneCount === FM_HOURLY.length;
          const dotCol = isPast ? statusColor(allDone ? 100 : doneCount > 0 ? 50 : 0) : "#333";
          return (
            <div key={h} style={{
              background: isCurrent ? "#0d1b2a" : "#0f0f1a",
              border: `1px solid ${isCurrent ? "#b8960c44" : "#1e1e2e"}`,
              borderRadius: 12, marginBottom: 8, overflow: "hidden",
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 14px", background: "#0f0f1a", borderBottom: "1px solid #1e1e2e",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {isCurrent && <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#b8960c" }} />}
                  <span style={{ fontSize: 13, fontWeight: 600, color: isCurrent ? "#b8960c" : "#ccc" }}>
                    {hLabel(h)}{isCurrent ? " — NOW" : ""}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, color: "#666" }}>{doneCount}/{FM_HOURLY.length}</span>
                  {isPast && <div style={{ width: 8, height: 8, borderRadius: "50%", background: dotCol }} />}
                </div>
              </div>
              {FM_HOURLY.map(t => {
                const key = fmHKey(selectedFM, h, t.id);
                const done = !!checks[key];
                const canTap = isPast && !done;
                return (
                  <TaskRow key={t.id} label={t.label} done={done} timestamp={checks[key]}
                    canTap={canTap} accent="#22c55e"
                    onTap={() => setModal({ key, fm: selectedFM, label: `${hLabel(h)} — ${t.label}`, weekly: false })} />
                );
              })}
            </div>
          );
        })}

        {subTab === "weekly" && FM_WEEKLY.map(t => {
          const key = fmWKey(selectedFM, t.id);
          const done = !!checks[key];
          return (
            <TaskRow key={t.id} label={t.label} done={done} timestamp={checks[key]}
              canTap={!done} accent="#22c55e"
              onTap={() => setModal({ key, fm: selectedFM, label: t.label, weekly: true })} />
          );
        })}
      </div>

      {modal && <Modal title={`${modal.fm} — Confirm`} subtitle={modal.label} onConfirm={confirmCheck} onCancel={() => setModal(null)} />}
      {toast && <Toast msg={toast} />}
    </div>
  );
}

// ── IT DASHBOARD ──────────────────────────────────────────────────────────────

function ITDashboard({ checks, onCheck }) {
  const [subTab, setSubTab] = useState("daily");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 2500); return () => clearTimeout(t); }
  }, [toast]);

  const allDaily = [...IT_DAILY, ...IT_SPAM];
  const totalScore = Math.round(
    ([...allDaily, ...IT_WEEKLY].filter(t =>
      checks[allDaily.includes(t) ? itDKey(t.id) : itWKey(t.id)]
    ).length / (allDaily.length + IT_WEEKLY.length)) * 100
  );

  function confirmCheck() {
    if (!modal) return;
    const ts = modal.weekly ? nowDt() : nowTs();
    onCheck(modal.key, ts);
    setToast("✓ Task confirmed");
    setModal(null);
  }

  const taskSets = { daily: IT_DAILY, spam: IT_SPAM, weekly: IT_WEEKLY };
  const keyFn = subTab === "weekly" ? itWKey : itDKey;
  const tasks = taskSets[subTab];

  return (
    <div style={{ flex: 1, overflow: "auto", background: "#0a0a0f" }}>
      <ScoreHeader title="IT Department Accountability" subtitle={dateLabel()} score={totalScore} />

      <div style={{ display: "flex", borderBottom: "1px solid #1e1e2e", margin: "0 0 0 0" }}>
        {[{ id: "daily", label: "Daily" }, { id: "spam", label: "Spam Checks" }, { id: "weekly", label: "Weekly" }].map(t => (
          <button key={t.id} onClick={() => setSubTab(t.id)} style={{
            flex: 1, padding: "12px 0", background: "none", border: "none",
            borderBottom: `2px solid ${subTab === t.id ? "#185fa5" : "transparent"}`,
            color: subTab === t.id ? "#60a5fa" : "#666",
            fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "Inter, sans-serif",
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "12px 16px 80px" }}>
        {subTab === "spam" && (
          <div style={{ background: "#0d1b3a", border: "1px solid #185fa544", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 12, color: "#93c5fd" }}>
            Spam checks must be run <strong>twice daily</strong> on all VoIP systems.
          </div>
        )}
        <div style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 12, overflow: "hidden" }}>
          {tasks.map(t => {
            const key = keyFn(t.id);
            const done = !!checks[key];
            return (
              <TaskRow key={t.id} label={t.label} done={done} timestamp={checks[key]}
                canTap={!done} accent="#60a5fa"
                onTap={() => setModal({ key, label: t.label, weekly: subTab === "weekly" })} />
            );
          })}
        </div>
      </div>

      {modal && <Modal title="Confirm task done" subtitle={modal.label} onConfirm={confirmCheck} onCancel={() => setModal(null)} />}
      {toast && <Toast msg={toast} />}
    </div>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────────────────

function MainDashboard({ checks, onCheck }) {
  const [drill, setDrill] = useState(null);
  const now = new Date().getHours();

  function getFMScore() {
    let total = 0, done = 0;
    FMS.forEach(fm => {
      HOURS.forEach(h => { if (h <= now) FM_HOURLY.forEach(t => { total++; if (checks[fmHKey(fm, h, t.id)]) done++; }); });
      FM_WEEKLY.forEach(t => { total++; if (checks[fmWKey(fm, t.id)]) done++; });
    });
    return total === 0 ? 0 : Math.round(done / total * 100);
  }

  function getITScore() {
    const all = [...IT_DAILY, ...IT_SPAM, ...IT_WEEKLY];
    const done = all.filter(t => checks[IT_WEEKLY.includes(t) ? itWKey(t.id) : itDKey(t.id)]).length;
    return Math.round(done / all.length * 100);
  }

  function getMissed() {
    let m = 0;
    FMS.forEach(fm => {
      HOURS.forEach(h => { if (h < now) FM_HOURLY.forEach(t => { if (!checks[fmHKey(fm, h, t.id)]) m++; }); });
    });
    [...IT_DAILY, ...IT_SPAM].forEach(t => { if (!checks[itDKey(t.id)]) m++; });
    return m;
  }

  const fmScore = getFMScore(), itScore = getITScore();
  const overall = Math.round((fmScore + itScore) / 2);
  const missed = getMissed();
  const overallCol = statusColor(overall);

  const depts = [
    { id: "fm", label: "Floor Management", name: "Katlego & Palesa", score: fmScore, accent: "#b8960c" },
    { id: "it", label: "IT Department", name: "IT Technician", accent: "#185fa5", score: itScore },
  ];

  return (
    <div style={{ flex: 1, overflow: "auto", background: "#0a0a0f" }}>
      <div style={{ background: "#0d1b2a", borderBottom: "2px solid #b8960c", padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#b8960c", textTransform: "uppercase", marginBottom: 2 }}>Conversion Sales Bible</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#fff" }}>Operations Command Centre</div>
            <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{dateLabel()}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 34, fontWeight: 700, color: overallCol }}>{overall}%</div>
            <div style={{ fontSize: 10, color: "#888", letterSpacing: 2, textTransform: "uppercase" }}>Overall</div>
            <div style={{ height: 3, background: "#1a1a2e", borderRadius: 2, marginTop: 6, width: 80, marginLeft: "auto" }}>
              <div style={{ height: "100%", width: `${overall}%`, background: overallCol, borderRadius: 2, transition: "width 0.5s" }} />
            </div>
          </div>
        </div>
      </div>

      {missed > 0 && (
        <div style={{ background: "#2d0a0a", borderBottom: "1px solid #7f1d1d", padding: "8px 16px", fontSize: 12, color: "#fca5a5", display: "flex", alignItems: "center", gap: 8 }}>
          ⚠️ {missed} missed check-in{missed > 1 ? "s" : ""} detected
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, padding: "12px 16px" }}>
        {[
          { label: "FM", val: fmScore + "%", col: statusColor(fmScore) },
          { label: "IT", val: itScore + "%", col: statusColor(itScore) },
          { label: "Done", val: Object.keys(checks).filter(k => k.startsWith(todayKey()) || k.startsWith(weekKey())).length, col: "#22c55e" },
          { label: "Missed", val: missed, col: missed > 0 ? "#ef4444" : "#22c55e" },
        ].map(s => (
          <div key={s.label} style={{ background: "#0f0f1a", border: "1px solid #1e1e2e", borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.col }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Dept cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "0 16px 16px" }}>
        {depts.map(d => {
          const col = statusColor(d.score);
          return (
            <div key={d.id} onClick={() => setDrill(drill === d.id ? null : d.id)} style={{
              background: drill === d.id ? "#0d1b2a" : "#0f0f1a",
              border: `1px solid ${drill === d.id ? d.accent : "#1e1e2e"}`,
              borderRadius: 12, padding: 14, cursor: "pointer",
            }}>
              <div style={{ fontSize: 10, color: d.accent, letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>{d.label}</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#fff", marginBottom: 10 }}>{d.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: col }} />
                <span style={{ fontSize: 22, fontWeight: 700, color: col }}>{d.score}%</span>
              </div>
              <div style={{ height: 3, background: "#1a1a2e", borderRadius: 2, marginTop: 8 }}>
                <div style={{ height: "100%", width: `${d.score}%`, background: col, borderRadius: 2 }} />
              </div>
              <div style={{ fontSize: 11, color: "#555", marginTop: 8 }}>
                {drill === d.id ? "▲ Collapse" : "▼ Drill down"}
              </div>
            </div>
          );
        })}
      </div>

      {/* Drill down */}
      {drill === "fm" && (
        <div style={{ margin: "0 16px 24px", background: "#0f0f1a", border: "1px solid #b8960c33", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "10px 14px", borderBottom: "1px solid #1e1e2e", fontSize: 12, fontWeight: 600, color: "#b8960c" }}>Floor Managers — Recent Hours</div>
          {FMS.map(fm => (
            <div key={fm}>
              <div style={{ padding: "8px 14px", background: "#0d1b2a", fontSize: 11, color: "#888", letterSpacing: 2, textTransform: "uppercase" }}>{fm}</div>
              {HOURS.filter(h => h <= now).slice(-3).map(h => {
                const doneCount = FM_HOURLY.filter(t => checks[fmHKey(fm, h, t.id)]).length;
                const col = statusColor(doneCount === FM_HOURLY.length ? 100 : doneCount > 0 ? 50 : 0);
                return (
                  <div key={h} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 14px", borderBottom: "1px solid #1e1e2e" }}>
                    <span style={{ fontSize: 12, color: "#ccc" }}>{hLabel(h)}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11, color: "#666" }}>{doneCount}/{FM_HOURLY.length}</span>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: col }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {drill === "it" && (
        <div style={{ margin: "0 16px 24px", background: "#0f0f1a", border: "1px solid #185fa544", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "10px 14px", borderBottom: "1px solid #1e1e2e", fontSize: 12, fontWeight: 600, color: "#60a5fa" }}>IT Department — Task Overview</div>
          {[{ label: "Daily Tasks", tasks: IT_DAILY, kf: itDKey }, { label: "Spam Checks", tasks: IT_SPAM, kf: itDKey }, { label: "Weekly", tasks: IT_WEEKLY, kf: itWKey }].map(group => (
            <div key={group.label}>
              <div style={{ padding: "6px 14px", background: "#0d1b3a", fontSize: 10, color: "#888", letterSpacing: 2, textTransform: "uppercase" }}>{group.label}</div>
              {group.tasks.map(t => {
                const done = !!checks[group.kf(t.id)];
                return (
                  <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 14px", borderBottom: "1px solid #1e1e2e" }}>
                    <span style={{ fontSize: 12, color: done ? "#60a5fa" : "#ccc" }}>{t.label}</span>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: done ? "#22c55e" : "#ef4444" }} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("main");
  const [checks, setChecks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("converfloor_checks") || "{}"); } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem("converfloor_checks", JSON.stringify(checks));
  }, [checks]);

  function handleCheck(key, value) {
    setChecks(prev => ({ ...prev, [key]: value }));
  }

  const tabs = [
    { id: "main", label: "Overview" },
    { id: "fm", label: "Floor Mgr" },
    { id: "it", label: "IT" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter, sans-serif", color: "#e8e0d0", maxWidth: 640, margin: "0 auto" }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0a0f; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
      `}</style>

      <div style={{ flex: 1, overflow: "auto" }}>
        {activeTab === "main" && <MainDashboard checks={checks} onCheck={handleCheck} />}
        {activeTab === "fm" && <FMDashboard checks={checks} onCheck={handleCheck} />}
        {activeTab === "it" && <ITDashboard checks={checks} onCheck={handleCheck} />}
      </div>

      {/* Bottom nav */}
      <div style={{
        display: "flex", borderTop: "1px solid #1e1e2e",
        background: "#0d0d18", position: "sticky", bottom: 0,
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            flex: 1, padding: "14px 0", background: "none", border: "none",
            borderTop: `2px solid ${activeTab === t.id ? "#b8960c" : "transparent"}`,
            color: activeTab === t.id ? "#b8960c" : "#555",
            fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
            cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "all 0.15s",
          }}>{t.label}</button>
        ))}
      </div>
    </div>
  );
}
