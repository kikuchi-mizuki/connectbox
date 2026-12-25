import { useEffect, useMemo, useRef, useState } from "react";
import { GA_MEASUREMENT_ID } from "../constants";

type TargetType = "exec" | "emp" | "both";
type AccountMode = "all" | "half" | "one";
type StepId =
  | "type"
  | "execPeople"
  | "empPeople"
  | "days"
  | "execPerdiem"
  | "empPerdiem"
  | "accountMode";
type Layout = "list" | "grid2" | "grid3";

type Answers = {
  type?: TargetType;
  execPeople?: number;
  empPeople?: number;
  days?: number;
  execPerdiem?: number;
  empPerdiem?: number;
  accountMode?: AccountMode;
};

type Option = {
  value: string | number;
  main: string;
  sub?: string;
};

type Step = {
  id: StepId;
  kicker: string;
  title: string;
  sub?: string;
  layout: Layout;
  options: Option[];
};

type CatResult = {
  people: number;
  annual: number;
  gross: number;
  companyCost: number;
  preTax: number;
  corpTax: number;
  afterTax: number;
};

type CalcResult = {
  exec: CatResult;
  emp: CatResult;
  people: { exec: number; emp: number; total: number };
  days: number;
  accounts: number;
  fee: number;
  annual: number;
  companyCost: number;
  preTax: number;
  corpTax: number;
  benefit: number;
  net: number;
};

const FEE_PER_ACCOUNT = 360000;
const COMPANY_SOCIAL = 0.15;
const CORP_RATE = 0.33;
const RATES = { emp: 0.226, exec: 0.339 };
const DEFAULTS = {
  execPeople: 1,
  empPeople: 5,
  days: 10,
  execPerdiem: 10000,
  empPerdiem: 3000,
};

function fmt(n: number) {
  return Math.round(n).toLocaleString("ja-JP");
}

function man(n: number) {
  return (Math.abs(n) / 10000).toFixed(1);
}

function peopleOf(a: Answers) {
  const exec =
    a.type === "exec" || a.type === "both"
      ? (a.execPeople ?? DEFAULTS.execPeople)
      : 0;
  const emp =
    a.type === "emp" || a.type === "both"
      ? (a.empPeople ?? DEFAULTS.empPeople)
      : 0;
  if (!a.type) return { exec: DEFAULTS.execPeople, emp: 0, total: DEFAULTS.execPeople };
  return { exec, emp, total: exec + emp };
}

function accountsOf(a: Answers) {
  const total = peopleOf(a).total;
  if (a.accountMode === "one") return 1;
  if (a.accountMode === "half") return Math.max(1, Math.ceil(total / 2));
  return Math.max(1, total);
}

function calcCat(
  people: number,
  days: number,
  perdiem: number,
  rate: number,
): CatResult {
  const annual = people * days * perdiem * 12;
  const gross = annual / (1 - rate);
  const companyCost = gross * (1 + COMPANY_SOCIAL);
  const preTax = companyCost - annual;
  const corpTax = preTax * CORP_RATE;
  const afterTax = preTax - corpTax;
  return { people, annual, gross, companyCost, preTax, corpTax, afterTax };
}

function calculate(a: Answers): CalcResult {
  const p = peopleOf(a);
  const days = a.days ?? DEFAULTS.days;
  const exec = calcCat(
    p.exec,
    days,
    a.execPerdiem ?? DEFAULTS.execPerdiem,
    RATES.exec,
  );
  const emp = calcCat(p.emp, days, a.empPerdiem ?? DEFAULTS.empPerdiem, RATES.emp);
  const accounts = accountsOf(a);
  const fee = FEE_PER_ACCOUNT * accounts;
  const benefit = exec.afterTax + emp.afterTax;
  return {
    exec,
    emp,
    people: p,
    days,
    accounts,
    fee,
    annual: exec.annual + emp.annual,
    companyCost: exec.companyCost + emp.companyCost,
    preTax: exec.preTax + emp.preTax,
    corpTax: exec.corpTax + emp.corpTax,
    benefit,
    net: benefit - fee,
  };
}

function stepsFor(a: Answers): Step[] {
  const steps: Step[] = [
    {
      id: "type",
      kicker: "対象",
      title: "日当を出すのは、誰ですか？",
      sub: "まずは一番近いものを選んでください。あとから変えられます。",
      layout: "list",
      options: [
        { value: "exec", main: "役員・経営者だけ", sub: "まずは自分から始める形" },
        { value: "emp", main: "従業員だけ", sub: "出張する社員に日当を出す形" },
        { value: "both", main: "役員＋従業員", sub: "両方まとめて試算する形" },
      ],
    },
  ];
  if (!a.type) return steps;

  if (a.type === "exec" || a.type === "both") {
    steps.push({
      id: "execPeople",
      kicker: "人数",
      title: "役員・経営者は何人ですか？",
      sub: "出張日当の対象になる人数です。1アカウント＝1名で料金がかかります。",
      layout: "grid3",
      options: [1, 2, 3, 5].map((n) => ({ value: n, main: `${n}人` })),
    });
  }
  if (a.type === "emp" || a.type === "both") {
    steps.push({
      id: "empPeople",
      kicker: "人数",
      title: "従業員は何人ですか？",
      sub: "出張日当の対象になる人数です。1アカウント＝1名で料金がかかります。",
      layout: "grid3",
      options: [1, 3, 5, 10, 20].map((n) => ({ value: n, main: `${n}人` })),
    });
  }
  steps.push({
    id: "days",
    kicker: "出張日数",
    title: "出張は月何日くらいですか？",
    sub: "1人あたりの平均で大丈夫です。近場の客先回りも、出張として扱う日数を入れてください。",
    layout: "grid3",
    options: [3, 5, 10, 15, 20].map((n) => ({ value: n, main: `月${n}日` })),
  });
  if (a.type === "exec" || a.type === "both") {
    steps.push({
      id: "execPerdiem",
      kicker: "日当",
      title: "役員の日当は、1日いくら想定ですか？",
      sub: "旅費規程で決める定額です。まずは目安で選んでください。",
      layout: "grid2",
      options: [5000, 7500, 10000, 15000].map((n) => ({
        value: n,
        main: `${fmt(n)}円`,
      })),
    });
  }
  if (a.type === "emp" || a.type === "both") {
    steps.push({
      id: "empPerdiem",
      kicker: "日当",
      title: "従業員の日当は、1日いくら想定ですか？",
      sub: "旅費規程で決める定額です。まずは目安で選んでください。",
      layout: "grid2",
      options: [2000, 3000, 5000, 8000].map((n) => ({
        value: n,
        main: `${fmt(n)}円`,
      })),
    });
  }
  if (peopleOf(a).total > 1) {
    const total = peopleOf(a).total;
    const half = Math.max(1, Math.ceil(total / 2));
    steps.push({
      id: "accountMode",
      kicker: "利用アカウント",
      title: "何人分のアカウントで始めますか？",
      sub: "料金は1アカウント（1名）・年36万円です。全員分でなくても始められます。",
      layout: "list",
      options: [
        {
          value: "all",
          main: `全員分（${total}アカウント）`,
          sub: `年${fmt(36 * total)}万円`,
        },
        {
          value: "half",
          main: `半分くらい（${half}アカウント）`,
          sub: `年${fmt(36 * half)}万円`,
        },
        {
          value: "one",
          main: "まずは1人だけ（1アカウント）",
          sub: "年36万円",
        },
      ],
    });
  }
  return steps;
}

function allAnswered(a: Answers) {
  return stepsFor(a).every((s) => a[s.id] !== undefined);
}

function typeLabel(t: TargetType) {
  return t === "exec" ? "役員・経営者" : t === "emp" ? "従業員" : "役員＋従業員";
}

function summaryItems(a: Answers) {
  const items: { stepId: StepId; label: string; value: string }[] = [];
  if (a.type) items.push({ stepId: "type", label: "対象", value: typeLabel(a.type) });
  if (a.execPeople !== undefined) {
    items.push({ stepId: "execPeople", label: "役員", value: `${a.execPeople}人` });
  }
  if (a.empPeople !== undefined) {
    items.push({ stepId: "empPeople", label: "従業員", value: `${a.empPeople}人` });
  }
  if (a.days !== undefined) {
    items.push({ stepId: "days", label: "出張", value: `月${a.days}日` });
  }
  if (a.execPerdiem !== undefined) {
    items.push({
      stepId: "execPerdiem",
      label: "役員日当",
      value: `${fmt(a.execPerdiem)}円`,
    });
  }
  if (a.empPerdiem !== undefined) {
    items.push({
      stepId: "empPerdiem",
      label: "従業員日当",
      value: `${fmt(a.empPerdiem)}円`,
    });
  }
  const r = calculate(a);
  if (r.people.total > 1) {
    items.push({
      stepId: "accountMode",
      label: "アカウント",
      value: `${r.accounts}人分`,
    });
  }
  return items;
}

function resultText(a: Answers) {
  const r = calculate(a);
  const lines = ["【旅費日当 かんたん診断】"];
  summaryItems(a).forEach((i) => {
    lines.push(`${i.label}：${i.value}`);
  });
  lines.push(`年間日当：${fmt(r.annual)}円`);
  lines.push(
    `同じ手取りを給与・役員報酬で渡す場合の会社コスト：${fmt(r.companyCost)}円`,
  );
  lines.push(`メリット（利用料を引く前）：${fmt(r.benefit)}円／年`);
  lines.push(
    `年間利用料：−${fmt(r.fee)}円（36万円 × ${r.accounts}アカウント、1アカウント＝1名）`,
  );
  lines.push(
    r.net >= 0
      ? `最終メリット：年間 約${man(r.net)}万円（${fmt(r.net)}円）安くなります`
      : `最終メリット：年間 約${man(r.net)}万円（${fmt(r.net)}円）のマイナス`,
  );
  lines.push("");
  lines.push(
    "※比べ方は「同じ手取りを給与・役員報酬で渡す場合」との比較だけです。法人税の節税分は足していません（足すと二重計上になるため）。経費が減ることで増える法人税分まで差し引いています。",
  );
  lines.push(
    "※本人の税・社会保険料は従業員22.6%／役員・経営者33.9%、会社負担15%、法人実効税率33%の概算です。利用料は全額そのまま引き、経費・消費税控除の効果は入れていません。",
  );
  return lines.join("\n");
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollToDiagnostic() {
  document.getElementById("diagnostic")?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function trackDiagnosticComplete(result: CalcResult, type?: TargetType) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "diagnostic_complete", {
    lead_source: "ryohi_one_diagnostic",
    primary_focus: type ?? "unknown",
    page_path: `${window.location.pathname}${window.location.search}`,
    send_to: GA_MEASUREMENT_ID,
    value: Math.round(result.net),
  });
}

function answerValue(a: Answers, id: StepId) {
  return a[id];
}

export default function RyohiOneDiagnostic() {
  const [answers, setAnswers] = useState<Answers>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [editingFromResult, setEditingFromResult] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);
  const [displayMan, setDisplayMan] = useState("0.0");
  const advancingRef = useRef(false);
  const trackedRef = useRef(false);
  const animRef = useRef<number | null>(null);

  const steps = useMemo(() => stepsFor(answers), [answers]);
  const step = steps[Math.min(currentStep, steps.length - 1)];
  const result = useMemo(() => calculate(answers), [answers]);

  useEffect(() => {
    if (!showResult) return;
    const target = Math.abs(result.net) / 10000;
    if (prefersReducedMotion()) {
      setDisplayMan(target.toFixed(1));
      return;
    }
    let start: number | null = null;
    const dur = 700;
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      setDisplayMan((target * eased).toFixed(1));
      if (t < 1) animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [showResult, result.net]);

  function choose(value: string | number) {
    if (advancingRef.current || !step) return;
    advancingRef.current = true;
    const next: Answers = { ...answers, [step.id]: value };
    if (step.id === "type" && answers.type && answers.type !== value) {
      delete next.execPeople;
      delete next.empPeople;
      delete next.execPerdiem;
      delete next.empPerdiem;
      delete next.accountMode;
    }
    setAnswers(next);

    window.setTimeout(() => {
      advancingRef.current = false;
      if (editingFromResult && step.id !== "type" && allAnswered(next)) {
        setAnswers(next);
        setShowResult(true);
        setEditingFromResult(false);
        scrollToDiagnostic();
        return;
      }
      const nextSteps = stepsFor(next);
      if (currentStep < nextSteps.length - 1) {
        setCurrentStep(currentStep + 1);
        scrollToDiagnostic();
      } else if (allAnswered(next)) {
        setShowResult(true);
        setEditingFromResult(false);
        if (!trackedRef.current) {
          trackedRef.current = true;
          trackDiagnosticComplete(calculate(next), next.type);
        }
        scrollToDiagnostic();
      } else {
        const idx = nextSteps.findIndex((s) => next[s.id] === undefined);
        setCurrentStep(idx < 0 ? 0 : idx);
        scrollToDiagnostic();
      }
    }, 220);
  }

  function goBack() {
    if (editingFromResult) {
      setEditingFromResult(false);
      setShowResult(true);
      scrollToDiagnostic();
      return;
    }
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  }

  function editStep(stepId: StepId) {
    const idx = stepsFor(answers).findIndex((s) => s.id === stepId);
    if (idx < 0) return;
    setCurrentStep(idx);
    setEditingFromResult(true);
    setShowResult(false);
    scrollToDiagnostic();
  }

  function restart() {
    trackedRef.current = false;
    advancingRef.current = false;
    setAnswers({});
    setCurrentStep(0);
    setEditingFromResult(false);
    setShowResult(false);
    setCopied(false);
    scrollToDiagnostic();
  }

  async function copyResult() {
    const text = resultText(answers);
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    };
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        done();
        return;
      }
    } catch {
      /* fallback below */
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  if (showResult) {
    const condParts: string[] = [];
    if (result.people.exec > 0) {
      condParts.push(
        `役員${result.people.exec}人 × 月${result.days}日 × 日当${fmt(answers.execPerdiem ?? DEFAULTS.execPerdiem)}円`,
      );
    }
    if (result.people.emp > 0) {
      condParts.push(
        `従業員${result.people.emp}人 × 月${result.days}日 × 日当${fmt(answers.empPerdiem ?? DEFAULTS.empPerdiem)}円`,
      );
    }
    const maxCost = Math.max(result.annual, result.companyCost, 1);
    const verdict =
      result.net >= 1000000
        ? "かなり大きい金額です。同じ手取りを給与・役員報酬で渡すより、これだけ会社のコストが下がる計算です。"
        : result.net >= 300000
          ? "しっかり残る金額です。利用料を引いても、年間でこれだけ安くなる計算です。"
          : result.net > 0
            ? "利用料を引いてもプラスです。出張日数や人数が増えるほど、金額は大きくなります。"
            : "この条件では、利用料の方が上回ります。人数を絞って始めるか、出張の多い人から対象にするとプラスに寄せられます。";

    const rows = [
      {
        name: "税引前の削減額",
        sub: "給与・役員報酬で渡す場合のコスト − 年間日当",
        amt: result.preTax,
      },
      {
        name: "増える法人税の差引",
        sub: "経費が減る分 × 法人実効税率33%（概算）",
        amt: -result.corpTax,
      },
      {
        name: "メリット小計（利用料を引く前）",
        sub: [
          result.people.exec > 0
            ? `役員分 ${fmt(result.exec.afterTax)}円（本人の税・社会保険料33.9%で概算）`
            : "",
          result.people.emp > 0
            ? `従業員分 ${fmt(result.emp.afterTax)}円（本人の税・社会保険料22.6%で概算）`
            : "",
        ]
          .filter(Boolean)
          .join(" ＋ "),
        amt: result.benefit,
      },
      {
        name: "年間利用料",
        sub: `${result.accounts}アカウント × 36万円（1アカウント＝1名）`,
        amt: -result.fee,
      },
    ];

    let suggest: { text: string; btn: string; onClick: () => void } | null =
      null;
    if (result.net < 0 && result.accounts > 1) {
      const trial = calculate({ ...answers, accountMode: "one" });
      suggest = {
        text:
          "まずは出張の多い1人だけ（1アカウント・年36万円）で始めると、" +
          (trial.net >= 0
            ? `年間約${man(trial.net)}万円のプラスになります。`
            : `マイナスは約${man(trial.net)}万円まで縮みます。`),
        btn: "1アカウントで計算し直す",
        onClick: () => {
          setAnswers({ ...answers, accountMode: "one" });
        },
      };
    } else if (result.net < 0) {
      suggest = {
        text: "出張日数が多い月や、日当の想定を上げた場合も試してみてください。条件のチップをタップすると、その場で変えられます。",
        btn: "条件を変えてみる",
        onClick: () => {
          setCurrentStep(0);
          setEditingFromResult(true);
          setShowResult(false);
          scrollToDiagnostic();
        },
      };
    }

    return (
      <div className="lt-diag">
        <div
          className={`lt-diag__hero${result.net < 0 ? " lt-diag__hero--neg" : ""}`}
        >
          <p className="lt-diag__hero-label">診断結果（利用料を引いた後）</p>
          <div className="lt-diag__hero-main">
            <span className="lt-diag__hero-num">約{displayMan}</span>
            <span className="lt-diag__hero-unit">
              {result.net >= 0 ? "万円 / 年 安くなります" : "万円 / 年 のマイナスです"}
            </span>
          </div>
          <p className="lt-diag__hero-verdict">{verdict}</p>
          <p className="lt-diag__hero-exact">
            正確には {fmt(result.net)}円／年（メリット約{man(result.benefit)}万円 −
            利用料{fmt(result.fee)}円）
          </p>
        </div>

        <div className="lt-diag__chips" aria-label="選んだ条件（タップで変更）">
          {summaryItems(answers).map((item) => (
            <button
              key={item.stepId}
              type="button"
              className="lt-diag__chip"
              aria-label={`${item.label} ${item.value} を変更する`}
              onClick={() => editStep(item.stepId)}
            >
              <small>{item.label}</small>
              <span>{item.value}</span>
              <span className="lt-diag__chip-edit">変更</span>
            </button>
          ))}
        </div>

        <div className="lt-diag__panel">
          <h3>内訳</h3>
          <p className="lt-diag__lead">
            {condParts.join(" ＋ ")} ＝ 年間日当 {fmt(result.annual)}円。
            同じ手取りを給与・役員報酬で渡す場合と比べた内訳です。
          </p>
          <div className="lt-diag__compare">
            <div className="lt-diag__cmp">
              <div className="lt-diag__cmp-head">
                <span>日当で渡す場合（会社コスト）</span>
                <strong>{fmt(result.annual)}円</strong>
              </div>
              <div className="lt-diag__bar lt-diag__bar--good">
                <i style={{ width: `${Math.round((result.annual / maxCost) * 100)}%` }} />
              </div>
            </div>
            <div className="lt-diag__cmp">
              <div className="lt-diag__cmp-head">
                <span>
                  {answers.type === "exec"
                    ? "同じ手取りを役員報酬で渡す場合"
                    : answers.type === "emp"
                      ? "同じ手取りを給与で渡す場合"
                      : "同じ手取りを給与・役員報酬で渡す場合"}
                </span>
                <strong>{fmt(result.companyCost)}円</strong>
              </div>
              <div className="lt-diag__bar lt-diag__bar--gray">
                <i
                  style={{
                    width: `${Math.round((result.companyCost / maxCost) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="lt-diag__rows">
            {rows.map((row) => (
              <div className="lt-diag__row" key={row.name}>
                <div className="lt-diag__row-name">
                  <span>{row.name}</span>
                  <small>{row.sub}</small>
                </div>
                <div
                  className={`lt-diag__row-amt${row.amt < 0 ? " is-neg" : ""}`}
                >
                  {row.amt < 0 ? "−" : ""}
                  {fmt(Math.abs(row.amt))}円
                </div>
              </div>
            ))}
            <div className="lt-diag__row lt-diag__row--total">
              <div className="lt-diag__row-name">最終メリット（年間）</div>
              <div
                className={`lt-diag__row-amt${result.net < 0 ? " is-neg" : ""}`}
              >
                {result.net < 0 ? "−" : ""}
                {fmt(Math.abs(result.net))}円
              </div>
            </div>
          </div>
        </div>

        {suggest ? (
          <div className="lt-diag__suggest">
            <p>{suggest.text}</p>
            <button type="button" className="lt-diag__btn" onClick={suggest.onClick}>
              {suggest.btn}
            </button>
          </div>
        ) : null}

        <div className="lt-diag__actions">
          <a
            className="btn btn--primary btn--large"
            href="#final-cta"
            data-cta-position="diagnostic_result"
          >
            この条件で相談する
          </a>
          <button type="button" className="lt-diag__btn" onClick={copyResult}>
            結果をコピーする
          </button>
          <button type="button" className="lt-diag__btn" onClick={restart}>
            最初から診断する
          </button>
          {copied ? <span className="lt-diag__copied">コピーしました</span> : null}
        </div>

        <p className="lt-diag__note">
          ※比べ方は「同じ手取りを給与・役員報酬で渡す場合」との比較だけです。法人税の節税分は足していません（給与・役員報酬も経費になるため、足すと二重計上になります）。むしろ経費が減ることで増える法人税分まで差し引いた控えめな数字です。
          <br />
          ※税率・保険料率は概算です。本人の税・社会保険料は従業員22.6%／役員・経営者33.9%、会社負担の社会保険料は15%、法人実効税率は33%で計算しています。実際の効果は給与・役員報酬の水準や会社の状況により異なります。
          <br />
          ※利用料は1アカウント（1名）・年36万円×アカウント数を全額そのまま引いています。利用料自体の経費・消費税控除の効果は入れていません。
          <br />
          ※日当が非課税として認められ、会社に課税所得があることが前提です。旅費規程の整備と、出張の実態・記録も必要です。最終的な金額の判断は顧問税理士にご確認ください。
        </p>
      </div>
    );
  }

  const selected = step ? answerValue(answers, step.id) : undefined;
  const progress = answers.type
    ? Math.round((currentStep / steps.length) * 100)
    : 8;
  const showIntro = currentStep === 0 && !editingFromResult;

  return (
    <div className="lt-diag">
      {showIntro ? (
        <div className="lt-diag__intro">
          <p>
            比べる相手は「同じ手取りを給与・役員報酬で渡す場合」。日当なら税金と社会保険料がかからない分、会社のコストが下がります。
          </p>
          <div className="lt-diag__points">
            <span>選択式・約30秒</span>
            <span>利用料差引後の金額</span>
            <span>二重計上なしの控えめ計算</span>
          </div>
        </div>
      ) : null}

      <div className="lt-diag__progress" aria-live="polite">
        <div className="lt-diag__progress-meta">
          <span>{editingFromResult ? "条件の変更" : `質問 ${currentStep + 1}`}</span>
          <span>
            {answers.type ? `${currentStep + 1} / ${steps.length}` : "全5問前後"}
          </span>
        </div>
        <div className="lt-diag__track">
          <div className="lt-diag__fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {step ? (
        <div className="lt-diag__card">
          <p className="lt-diag__kicker">{step.kicker}</p>
          <h3 className="lt-diag__title">{step.title}</h3>
          {step.sub ? <p className="lt-diag__sub">{step.sub}</p> : null}
          <div
            className={`lt-diag__options${step.layout !== "list" ? ` lt-diag__options--${step.layout}` : ""}`}
            role="group"
            aria-label={step.title}
          >
            {step.options.map((opt) => {
              const isSelected = selected === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  className={`lt-diag__opt${isSelected ? " is-selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => choose(opt.value)}
                >
                  <span className="lt-diag__opt-main">{opt.main}</span>
                  {opt.sub ? (
                    <span className="lt-diag__opt-sub">{opt.sub}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="lt-diag__nav">
            {currentStep === 0 && !editingFromResult ? (
              <span />
            ) : (
              <button type="button" className="lt-diag__back" onClick={goBack}>
                {editingFromResult ? "← 結果に戻る" : "← 戻る"}
              </button>
            )}
            <p className="lt-diag__live">
              {!answers.type ? (
                <>
                  答えていくと
                  <br />
                  概算がここに出ます
                </>
              ) : result.net >= 0 ? (
                <>
                  ここまでの概算
                  <br />
                  年間 <b>約{man(result.net)}万円</b> 安くなる見込み
                </>
              ) : (
                <>
                  ここまでの概算
                  <br />
                  利用料差引後は <b className="is-neg">約{man(result.net)}万円</b>{" "}
                  のマイナス
                </>
              )}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
