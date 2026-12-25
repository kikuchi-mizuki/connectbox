import { useState, type FormEvent } from "react";
import { CONNECT_BOX_EMAIL, GA_MEASUREMENT_ID } from "../constants";
import { trackGenerateLead } from "../lib/ga";

type Choice = 0 | 1 | 2;
type Step = "quiz" | "result";
type FormStatus = "idle" | "submitting" | "success" | "error";

type PillarId = "catalog" | "reply" | "promo" | "capacity";

type Question = {
  id: string;
  pillar: PillarId;
  text: string;
};

type PillarResult = {
  id: PillarId;
  title: string;
  headline: string;
  advice: string[];
  trialFocus: string;
};

const QUESTIONS: Question[] = [
  {
    id: "q1",
    pillar: "catalog",
    text: "新商品の登録やページ修正は、計画どおり進められていますか？",
  },
  {
    id: "q2",
    pillar: "reply",
    text: "問い合わせ・レビュー返信は、当日〜翌営業日で回せていますか？",
  },
  {
    id: "q3",
    pillar: "promo",
    text: "クーポン設定やキャンペーン準備は、注文対応に押されず進めていますか？",
  },
  {
    id: "q4",
    pillar: "capacity",
    text: "商品登録・返信・設定を、滞りなく回せる人員は足りていますか？",
  },
];

const CHOICES: { value: Choice; label: string }[] = [
  { value: 0, label: "ほぼできている" },
  { value: 1, label: "ときどき" },
  { value: 2, label: "ほぼできていない" },
];

const PILLARS: Record<PillarId, PillarResult> = {
  catalog: {
    id: "catalog",
    title: "出品・更新",
    headline: "いちばん効くのは、売れる棚を止めないことです",
    advice: [
      "登録・修正の優先順位を週次で切り、滞留を見える化する",
      "必須項目のチェックリストで差し戻しを減らす",
      "2週間は完了件数で振り返り、機会損失を抑える",
    ],
    trialFocus: "商品登録・ページ修正（出品・更新）",
  },
  reply: {
    id: "reply",
    title: "顧客対応",
    headline: "いちばん効くのは、返信速度で評価を守ることです",
    advice: [
      "問い合わせの一次返信を当日〜翌営業日午前に固定する",
      "レビュー返信の型を用意し、未処理を毎日消化する",
      "判断が要るものだけ社内へ渡し、定型は外に出す",
    ],
    trialFocus: "問い合わせ／レビュー返信（顧客対応）",
  },
  promo: {
    id: "promo",
    title: "販促設定",
    headline: "いちばん効くのは、受注後対応で販促を止めないことです",
    advice: [
      "クーポン・キャンペーン設定を定例タスクにする",
      "受注後の定型処理と販促準備の時間を分ける",
      "設定完了をレポートし、後回しをなくす",
    ],
    trialFocus: "クーポン・キャンペーン設定（販促）",
  },
  capacity: {
    id: "capacity",
    title: "人手の不足",
    headline: "いちばん効くのは、足りない作業を外に出すことです",
    advice: [
      "登録・返信・設定など手を動かす作業を外に出す",
      "権限と手順を先に合わせ、顔合わせ後すぐ着手する",
      "終わった件数・返信の速さで「回っている」状態を共有する",
    ],
    trialFocus: "足りない日々の作業の代行",
  },
};

const PILLAR_ORDER: PillarId[] = ["catalog", "reply", "promo", "capacity"];

function trackDiagnosticComplete(primary: PillarId, leadSource: string) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "diagnostic_complete", {
    lead_source: leadSource,
    primary_focus: primary,
    page_path: `${window.location.pathname}${window.location.search}`,
    send_to: GA_MEASUREMENT_ID,
  });
}

type Props = {
  leadSource?: string;
  /** 広告LPなど、トライアル開始ではなく資料・案内受け取りを主CVにする */
  softGuide?: boolean;
};

export default function BackOfficeDiagnostic({
  leadSource = "back_office_diagnostic",
  softGuide = false,
}: Props) {
  const [step, setStep] = useState<Step>("quiz");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<string, Choice>>>({});
  const [primary, setPrimary] = useState<PillarId | null>(null);
  const [scores, setScores] = useState<Record<PillarId, number> | null>(null);
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const current = QUESTIONS[index];
  const progress = `${index + 1} / ${QUESTIONS.length}`;

  function selectChoice(choice: Choice) {
    const nextAnswers = { ...answers, [current.id]: choice };
    setAnswers(nextAnswers);

    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      return;
    }

    const tally: Record<PillarId, number> = {
      catalog: 0,
      reply: 0,
      promo: 0,
      capacity: 0,
    };
    for (const q of QUESTIONS) {
      const c = nextAnswers[q.id];
      if (c === undefined) continue;
      tally[q.pillar] += c;
    }

    let best: PillarId = "catalog";
    let bestScore = -1;
    for (const id of PILLAR_ORDER) {
      if (tally[id] > bestScore) {
        bestScore = tally[id];
        best = id;
      }
    }

    setScores(tally);
    setPrimary(best);
    setStep("result");
    trackDiagnosticComplete(best, leadSource);
  }

  function restart() {
    setStep("quiz");
    setIndex(0);
    setAnswers({});
    setPrimary(null);
    setScores(null);
    setFormStatus("idle");
    setErrorMessage("");
  }

  async function onLeadSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (formStatus === "submitting" || !primary) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const company = String(data.get("company") ?? "").trim();
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();

    if (!company || !name || !email) {
      setFormStatus("error");
      setErrorMessage("会社名、お名前、メールアドレスは必須です。");
      return;
    }

    setFormStatus("submitting");
    setErrorMessage("");

    const result = PILLARS[primary];
    const pageUrl =
      typeof window !== "undefined" ? window.location.href : "";

    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(CONNECT_BOX_EMAIL)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: softGuide
              ? "【Connect Box】広告LP・診断後のご案内"
              : "【Connect Box】無料簡易診断リード",
            _template: "table",
            _captcha: "false",
            種別: softGuide
              ? "広告LP・診断後のご案内（ネットショップ運営代行）"
              : "無料簡易診断（ネットショップ運営代行）",
            優先強化ポイント: result.title,
            診断結果: result.headline,
            トライアル推奨: result.trialFocus,
            スコア_出品更新: scores?.catalog ?? "",
            スコア_お客様対応: scores?.reply ?? "",
            スコア_売り出し準備: scores?.promo ?? "",
            スコア_人手不足: scores?.capacity ?? "",
            会社名: company,
            お名前: name,
            メールアドレス: email,
            電話番号: phone || "（未記入）",
            ページ: pageUrl,
          }),
        },
      );

      if (!res.ok) throw new Error(`submit_failed_${res.status}`);

      trackGenerateLead({
        lead_source: leadSource,
        primary_focus: primary,
        page_path: `${window.location.pathname}${window.location.search}`,
        cta_position: "diagnostic",
      });
      setFormStatus("success");
      form.reset();
    } catch {
      setFormStatus("error");
      setErrorMessage(
        "送信に失敗しました。時間をおいて再度お試しいただくか、LINE・メールでご連絡ください。",
      );
    }
  }

  if (step === "result" && primary) {
    const result = PILLARS[primary];
    return (
      <div className="bo-diag">
        <p className="bo-diag__eyebrow">診断結果</p>
        <h3 className="bo-diag__result-title">{result.headline}</h3>
        <p className="bo-diag__focus">
          優先して強化する領域：<strong>{result.title}</strong>
        </p>
        <ul className="bo-diag__advice">
          {result.advice.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="bo-diag__trial">
          {softGuide
            ? `まずは「${result.trialFocus}」から整えると、お店の運営が動きやすくなります。`
            : `2週間無料なら、まず「${result.trialFocus}」から動かし、終わった件数・返信の速さで振り返れます。`}
        </p>

        <div className="bo-diag__lead">
          <h4>
            {softGuide
              ? "この結果をもとに、ご案内をお送りします"
              : "この結果をもとに、無料トライアルのご案内を送ります"}
          </h4>
          <p>
            {softGuide
              ? "画面の診断結果はすでに表示済みです。会社名とメールを送ると、会社概要・進め方・料金目安など詳細をご案内します。"
              : "画面の診断結果はすでに表示済みです。会社名とメールを送ると、内容に合わせた無料トライアルの案内をメールでお送りします。"}
          </p>

          {formStatus === "success" ? (
            <div className="cb-lead-form cb-lead-form--done" role="status">
              <p className="cb-lead-form__done-title">受け付けました</p>
              <p className="cb-lead-form__done-body">
                {softGuide
                  ? "診断結果を踏まえて、ご案内をお送りします。"
                  : "診断結果を踏まえて、ご案内します。お急ぎの方は上のLINE・日程調整もご利用ください。"}
              </p>
            </div>
          ) : (
            <form className="cb-lead-form" onSubmit={onLeadSubmit} noValidate>
              <div className="cb-lead-form__grid">
                <label className="cb-lead-form__field">
                  <span>
                    会社名 <abbr title="必須">*</abbr>
                  </span>
                  <input
                    name="company"
                    type="text"
                    autoComplete="organization"
                    required
                    placeholder="株式会社〇〇"
                  />
                </label>
                <label className="cb-lead-form__field">
                  <span>
                    お名前 <abbr title="必須">*</abbr>
                  </span>
                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="山田 太郎"
                  />
                </label>
                <label className="cb-lead-form__field">
                  <span>
                    メールアドレス <abbr title="必須">*</abbr>
                  </span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                  />
                </label>
                <label className="cb-lead-form__field">
                  <span>
                    電話番号 <em>（任意）</em>
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="090-0000-0000"
                  />
                </label>
              </div>
              <p className="cb-lead-form__note">
                {softGuide
                  ? "ご連絡は、診断結果に合わせたご案内にのみ使います。"
                  : "ご連絡は、診断結果に合わせた無料トライアルのご案内にのみ使います。"}
              </p>
              {formStatus === "error" ? (
                <p className="cb-lead-form__error" role="alert">
                  {errorMessage}
                </p>
              ) : null}
              <button
                className="btn btn--primary btn--large"
                type="submit"
                disabled={formStatus === "submitting"}
              >
                {formStatus === "submitting"
                  ? "送信中…"
                  : softGuide
                    ? "ご案内を受け取る"
                    : "メールで無料トライアル案内を受け取る"}
              </button>
            </form>
          )}
        </div>

        <div className="bo-diag__actions">
          <a className="btn btn--primary" href="#final-cta">
            {softGuide ? "ご案内を受け取る" : "無料トライアルを相談する"}
          </a>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={restart}
          >
            もう一度診断する
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bo-diag">
      <div className="bo-diag__progress" aria-live="polite">
        <span>{progress}</span>
        <div
          className="bo-diag__bar"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={index + 1}
        >
          <span
            style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>
      <h3 className="bo-diag__question">{current.text}</h3>
      <div className="bo-diag__choices" role="group" aria-label="回答選択肢">
        {CHOICES.map((c) => (
          <button
            key={c.value}
            type="button"
            className="bo-diag__choice"
            onClick={() => selectChoice(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>
      {index > 0 ? (
        <button
          type="button"
          className="bo-diag__back"
          onClick={() => setIndex(index - 1)}
        >
          前の質問に戻る
        </button>
      ) : null}
    </div>
  );
}
