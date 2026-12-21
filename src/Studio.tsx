import { useState } from "react";
import {
  blank,
  choiceName,
  example,
  rank,
  report,
  scores,
  summary,
  type Decision,
} from "./model";

const colors = ["#ffb38b", "#b9beff", "#a6daca", "#ffbadb"];
const letters = "ABCD";
const portable =
  document.documentElement.hasAttribute("data-portable") ||
  location.protocol === "file:" ||
  location.protocol === "about:" ||
  location.protocol === "blob:";
function Balance({ values }: { values: number[] }) {
  const [first, second] = rank(values);
  const left = Math.min(first.i, second.i),
    right = Math.max(first.i, second.i);
  const tilt = Math.atan((values[right] - values[left]) / 10) * 0.65;
  const dy = 172 * Math.sin(tilt),
    dx = 172 * Math.cos(tilt);
  return (
    <svg
      aria-hidden="true"
      className="balance"
      viewBox="0 0 550 348"
      fill="none"
    >
      <defs>
        <linearGradient id="copper">
          <stop stopColor="#96573b" />
          <stop offset=".45" stopColor="#ffcca7" />
          <stop offset="1" stopColor="#ba6d4c" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#cd7353" stopOpacity=".28" />
          <stop offset="1" stopColor="#713733" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="275" cy="178" rx="268" ry="190" fill="url(#light)" />
      <g stroke="#e5a583" strokeWidth=".7">
        {[120, 138, 146].map((r) => (
          <circle key={r} cx="275" cy="174" r={r} opacity=".34" />
        ))}
        {Array.from({ length: 100 }, (_, i) => (
          <path
            key={i}
            d={`M275 27v${i % 5 ? 5 : 11}`}
            transform={`rotate(${i * 3.6} 275 174)`}
            opacity=".55"
          />
        ))}
        <path d="M275 7V329M27 174H520" strokeDasharray="2 5" opacity=".6" />
      </g>
      <path
        fill="url(#copper)"
        d="M208 307L251 296L270 261L274 83H276L280 261L299 296L342 307ZM203 310H347V314H203Z"
      />
      <path
        stroke="url(#copper)"
        strokeWidth="2"
        d="M275 68V87M262 296H288M272 273L252 303M278 273L298 303"
      />
      <g className="beam" style={{ transform: `rotate(${tilt}rad)` }}>
        <path stroke="url(#copper)" strokeWidth="3" d="M91 107H459" />
        <path
          stroke="#ffd2ae"
          strokeWidth="1"
          d="M103 107Q145 117 275 94Q405 117 447 107"
        />
        <path fill="#fecca5" d="M275 78L290 102L275 126L260 102Z" />
        <circle cx="275" cy="102" r="6" fill="#2d1715" />
      </g>
      {[left, right].map((index, i) => (
        <g
          key={i}
          className="pan"
          style={{
            transform: `translate(${275 + (i ? dx : -dx)}px,${102 + (i ? dy : -dy)}px)`,
          }}
        >
          <circle r="6" cy="5" fill={colors[index]} />
          <g stroke={colors[index]} strokeWidth="1.1">
            <path d="M-69 136L0 6L69 136Z" />
            <path d="M-48 136L0 6L48 136" opacity=".45" />
            {Array.from({ length: 11 }, (_, n) => (
              <path
                key={n}
                d={`M-69 136 Q0 ${137 + n * 6} 69 136`}
                opacity=".77"
              />
            ))}
          </g>
          <text
            y="111"
            fill={colors[index]}
            fontFamily="Instrument,serif"
            fontSize="38"
            textAnchor="middle"
          >
            {letters[index]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Studio() {
  const [d, change] = useState<Decision>(example);
  const [mode, setMode] = useState<"matrix" | "brief">("matrix");
  const [confirm, setConfirm] = useState(false);
  const [busy, loading] = useState(false);
  const [ai, setAi] = useState("");
  const [error, setError] = useState("");
  const values = scores(d);
  function update(mutator: (copy: Decision) => void) {
    const copy = structuredClone(d);
    mutator(copy);
    change(copy);
    setAi("");
    setError("");
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([report(d)], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "decision-forge.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  async function analyze() {
    if (!d.question.trim() || d.choices.some((c) => !c.trim())) {
      setError("Name the question and all options in the matrix first.");
      return;
    }
    loading(true);
    setError("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: d.question, options: d.choices }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.decisionSummary !== "string")
        throw new Error();
      setAi(result.decisionSummary + "\n\n" + result.finalRecommendation);
    } catch {
      setError(
        "AI review unavailable. Check the optional Gemini server configuration. The local comparison still works.",
      );
    } finally {
      loading(false);
    }
  }
  return (
    <>
      <header>
        <div className="logo">
          <svg
            viewBox="0 0 42 42"
            fill="none"
            aria-hidden="true"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M21 2L40 21L21 40L2 21ZM21 8L34 21L21 34L8 21ZM21 2V40M2 21H40" />
            <circle cx="21" cy="21" r="5" fill="currentColor" />
          </svg>
          Decision Forge
        </div>
        <nav aria-label="View">
          <button
            disabled={busy}
            aria-pressed={mode === "matrix"}
            onClick={() => setMode("matrix")}
          >
            Matrix
          </button>
          <button
            aria-pressed={mode === "brief"}
            onClick={() => setMode("brief")}
          >
            Decision brief
          </button>
        </nav>
        <button disabled={busy} onClick={() => setConfirm(true)}>
          New decision <span aria-hidden="true">+</span>
        </button>
      </header>
      <main>
        {confirm && (
          <div className="confirm row" role="alert">
            <span>
              Replace the current worksheet? Export it first to keep a copy.
            </span>
            <div className="actions">
              <button onClick={() => setConfirm(false)}>Cancel</button>
              <button
                className="primary"
                onClick={() => {
                  change(blank());
                  setAi("");
                  setError("");
                  setMode("matrix");
                  setConfirm(false);
                }}
              >
                Start fresh
              </button>
            </div>
          </div>
        )}
        <section className="hero">
          <div className="stack">
            <small>
              {d === example ? "Worked example" : "Personal worksheet"} &nbsp; /
              &nbsp; Weighted comparison
            </small>
            <h1>
              Weigh the <em>options.</em>
            </h1>
            <p>
              Rate each choice against what matters to you. Adjust a weight to
              see how much it changes the result.
            </p>
            <div className="results">
              {values.map((v, i) => (
                <div className="score" key={i} style={{ color: colors[i] }}>
                  <span className="key">{letters[i]}</span>
                  <span className="choice">{choiceName(d, i)}</span>
                  <span className="value">{v.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="instrument">
            <Balance values={values} />
            <div className="label">
              Top two &nbsp; / &nbsp; Higher score sits lower
            </div>
          </div>
        </section>
        {mode === "matrix" ? (
          <section className="stack sheet" key="matrix">
            <div className="row">
              <h2>Decision matrix</h2>
              <button className="link" onClick={download}>
                Export worksheet ↓
              </button>
            </div>
            <label className="stack field">
              <span className="label">Question</span>
              <input
                aria-label="Question"
                placeholder="What are you deciding?"
                maxLength={200}
                value={d.question}
                onChange={(e) => update((c) => (c.question = e.target.value))}
              />
            </label>
            <div className="choices">
              {d.choices.map((name, i) => (
                <label className="name" key={i}>
                  <span className="key" style={{ color: colors[i] }}>
                    {letters[i]}
                  </span>
                  <input
                    aria-label={"Option " + letters[i]}
                    placeholder={"Option " + letters[i]}
                    maxLength={48}
                    value={name}
                    onChange={(e) =>
                      update((c) => (c.choices[i] = e.target.value))
                    }
                  />
                  {d.choices.length > 2 && (
                    <button
                      className="link"
                      aria-label={"Remove option " + letters[i]}
                      onClick={() =>
                        update((c) => {
                          c.choices.splice(i, 1);
                          c.factors.forEach((f) => f.ratings.splice(i, 1));
                        })
                      }
                    >
                      ×
                    </button>
                  )}
                </label>
              ))}
              {d.choices.length < 4 && (
                <button
                  onClick={() =>
                    update((c) => {
                      c.choices.push("");
                      c.factors.forEach((f) => f.ratings.push(5));
                    })
                  }
                >
                  + Option
                </button>
              )}
            </div>
            <p>
              Weight sets importance from 1 to 5. Rate each option from 0 to 10,
              where 10 is the best fit.
            </p>
            <div>
              {d.factors.map((f, j) => (
                <div className="factor" key={j}>
                  <label>
                    <span className="label">Criterion {j + 1}</span>
                    <input
                      value={f.label}
                      maxLength={55}
                      placeholder="e.g. Flexibility"
                      onChange={(e) =>
                        update((c) => (c.factors[j].label = e.target.value))
                      }
                    />
                  </label>
                  <label>
                    <span className="label">Weight · {f.weight}</span>
                    <input
                      type="range"
                      aria-label={"Weight " + (j + 1)}
                      min="1"
                      max="5"
                      value={f.weight}
                      onChange={(e) =>
                        update(
                          (c) => (c.factors[j].weight = Number(e.target.value)),
                        )
                      }
                    />
                  </label>
                  <div className="ratings">
                    {f.ratings.map((r, i) => (
                      <label key={i}>
                        <span className="label" style={{ color: colors[i] }}>
                          {letters[i]} · {r}
                        </span>
                        <input
                          aria-label={"Rating " + letters[i] + " " + (j + 1)}
                          style={{ accentColor: colors[i] }}
                          type="range"
                          min="0"
                          max="10"
                          value={r}
                          onChange={(e) =>
                            update(
                              (c) =>
                                (c.factors[j].ratings[i] = Number(
                                  e.target.value,
                                )),
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <button
                    className="link"
                    disabled={d.factors.length === 1}
                    aria-label={"Remove criterion " + (j + 1)}
                    onClick={() => update((c) => c.factors.splice(j, 1))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="row">
              <button
                disabled={d.factors.length >= 8}
                onClick={() =>
                  update((c) =>
                    c.factors.push({
                      label: "",
                      weight: 3,
                      ratings: c.choices.map(() => 5),
                    }),
                  )
                }
              >
                + Criterion
              </button>
              <button
                className="primary"
                onClick={() => {
                  setMode("brief");
                  window.scrollTo(0, 0);
                }}
              >
                Read brief →
              </button>
            </div>
          </section>
        ) : (
          <section key="brief" className="split sheet">
            <div className="stack">
              <small>Decision brief</small>
              <h2>{d.question.trim() || "Your decision"}</h2>
              <h3>{summary(d)}</h3>
              {rank(values).map(({ i, score }) => (
                <div key={i} className="result">
                  <span>{choiceName(d, i)}</span>
                  <span>{score.toFixed(2)} / 10</span>
                  <div>
                    <i
                      style={{ width: score * 10 + "%", background: colors[i] }}
                    />
                  </div>
                </div>
              ))}
              <p>
                Each score is the sum of ratings multiplied by their weights,
                divided by total weight. It reflects your judgement. A narrow
                lead is worth testing with different weights.
              </p>
              <div className="actions">
                <button onClick={download} className="primary">
                  Export worksheet ↓
                </button>
                <button disabled={busy} onClick={() => setMode("matrix")}>
                  Edit ratings
                </button>
              </div>
            </div>
            <aside className="panel stack">
              <small>Check the result</small>
              <h3>What if a priority changed?</h3>
              {d.factors.length === 1 ? (
                <p>Add another criterion to test each factor’s influence.</p>
              ) : (
                d.factors.map((f, j) => (
                  <p key={j}>
                    Without <strong>{f.label || "criterion " + (j + 1)}</strong>{" "}
                    ·{" "}
                    {summary({
                      ...d,
                      factors: d.factors.filter((_, k) => k !== j),
                    })}
                  </p>
                ))
              )}
              {!portable && (
                <>
                  <hr />
                  <h3>Second opinion</h3>
                  <p>
                    Optional. Send the question and option names to Gemini for
                    an independent AI review. Your ratings stay here.
                  </p>
                  <button disabled={busy} onClick={analyze}>
                    {busy ? "Requesting review…" : "Request AI review"}
                  </button>
                  <p role="status">{error || ai}</p>
                </>
              )}
            </aside>
          </section>
        )}
      </main>
      <footer>
        <span>Decision Forge &nbsp; / &nbsp; Volume II</span>
        <span>Export before closing</span>
        {!portable && <a href="?mode=classic">Classic AI workspace</a>}
        <a href="https://github.com/dnti07/Decision-Forger/tree/v1-original">
          Version 1 →
        </a>
      </footer>
    </>
  );
}
