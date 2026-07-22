import WaitlistForm from "./WaitlistForm";

export default function Home() {
  return (
    <div className="wrap">
      <header className="topbar">
        <div className="wordmark">8848</div>
        <div className="tag">Everest · 8,848 m</div>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow fade-up d1">AI voice coaching → mind-twin matching</p>
          <h1 className="fade-up d1">Speak your way up the mountain.</h1>
          <p className="sub fade-up d2">Meet your match at the summit.</p>
          <p className="lede fade-up d3">
            Speak aloud on a fresh topic each day. An AI coach reads both layers —{" "}
            <strong>your voice</strong> (pace, pauses, fillers) and{" "}
            <strong>your thinking</strong> (where your mind sprints, where it
            stalls) — and shows you exactly how to get sharper. Every session
            earns meters of altitude. At the summit, you meet the climber whose
            mind is most like yours.
          </p>

          <div className="form-block fade-up d4">
            <WaitlistForm />
            <p className="microcopy">
              No spam. One email when the first climb opens.
            </p>
          </div>

          <Mountain />
        </section>

        <section className="how">
          <p className="how-head">How the climb works</p>
          <div className="steps">
            <div className="step">
              <span className="num">01</span>
              <h3>Speak</h3>
              <p>A new topic each day. You talk it through out loud — voice only, no camera.</p>
            </div>
            <div className="step">
              <span className="num">02</span>
              <h3>Get coached</h3>
              <p>
                AI reads your delivery and your thinking, then hands you a report
                specific enough to screenshot.
              </p>
            </div>
            <div className="step">
              <span className="num">03</span>
              <h3>Climb</h3>
              <p>Every session earns altitude. Consistency is rewarded — improvement even more.</p>
              <span className="alt">≈ 300 m / day</span>
            </div>
            <div className="step">
              <span className="num">04</span>
              <h3>Meet your mind-twin</h3>
              <p>
                At 8,848 m you meet the climber most like you, drawn from
                everything you said on the way up.
              </p>
              <span className="alt">the summit is free, always</span>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <span>8848 — speak your way up the mountain</span>
        <span className="anniv">Summit Day · May 29</span>
      </footer>
    </div>
  );
}

function Mountain() {
  return (
    <div className="mountain" aria-hidden="true">
      <svg viewBox="0 0 1120 420" role="img">
        {/* base line + technical ticks */}
        <line className="tick" x1="0" y1="392" x2="1120" y2="392" />
        {Array.from({ length: 19 }).map((_, i) => {
          const x = i * 60 + 20;
          return <line key={i} className="tick" x1={x} y1="392" x2={x} y2="400" />;
        })}

        {/* faint background ridge for depth */}
        <path
          className="ridge-back"
          d="M0,392 L90,340 L180,352 L300,290 L400,312 L500,248 L590,132 L640,150 L740,270 L860,236 L980,300 L1120,352"
        />

        {/* contour hints near the summit */}
        <path className="contour" d="M520,300 L590,132 L700,300" />
        <path className="contour" d="M556,300 L590,206 L636,300" />

        {/* main Everest ridge (draws in on load) */}
        <path
          className="ridge"
          pathLength={1}
          d="M0,392 L120,332 L210,312 L300,258 L385,282 L470,196 L560,168 L620,62 L688,166 L770,132 L858,222 L946,200 L1036,270 L1120,308"
        />

        {/* summit guide line + marker */}
        <line className="guide" x1="620" y1="62" x2="1092" y2="62" />
        <circle className="summit-dot" cx="620" cy="62" r="4" />
        <text className="svg-label" x="1092" y="58" textAnchor="end">
          8,848 m — summit
        </text>
        <text className="svg-label-dim" x="16" y="386">
          0 m — basecamp
        </text>
      </svg>
    </div>
  );
}
