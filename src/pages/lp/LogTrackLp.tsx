import { motion, useReducedMotion } from "framer-motion";
import type { MouseEvent } from "react";
import ConnectBoxContactCards from "../../components/ConnectBoxContactCards";
import FadeIn from "../../components/FadeIn";
import RyohiOneDiagnostic from "../../components/RyohiOneDiagnostic";
import { SITE_URL } from "../../constants";
import { usePageMeta } from "../../hooks/usePageMeta";

const PAGE_PATH = "/connect-box/ryohi-one";
const PAGE_TITLE = "旅費One｜旅費管理（リリース前）｜Connect Box";
const PAGE_DESCRIPTION =
  "Connect Boxの旅費One（リリース前）。旅費管理をひとつに。出張の移動をGPSで自動記録し、日当計算・出張報告書までつなげる。事前のご相談を受付中。";

function getRyohiOneServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "旅費One",
    alternateName: ["旅費ワン", "旅費管理", "出張管理"],
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}${PAGE_PATH}`,
    provider: {
      "@type": "Organization",
      name: "株式会社T-connect",
      url: `${SITE_URL}/`,
    },
    areaServed: "JP",
    serviceType: "旅費管理クラウド（リリース前）",
  };
}

const chips = ["リリース前", "自動で記録", "日当が見える", "かんたん診断"];

const beforeAfter = [
  { before: "移動を手入力", after: "GPSで自動記録" },
  { before: "日当を手計算", after: "自動で確認" },
  { before: "月末に報告書", after: "記録から作成" },
  { before: "根拠が曖昧", after: "移動履歴が残る" },
];

const flow = [
  {
    n: "01",
    title: "記録する",
    body: "アプリがGPSで移動を取得",
    image:
      "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80",
  },
  {
    n: "02",
    title: "確認する",
    body: "私用の移動はWebで除外",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  },
  {
    n: "03",
    title: "日当が出る",
    body: "ログから清算額を表示",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80",
  },
  {
    n: "04",
    title: "報告書へ",
    body: "記録から作成までつなぐ",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
  },
];

const faqs = [
  {
    q: "いま申し込めますか？",
    a: "旅費Oneは現在リリース準備中です。公開前のご相談・ご要望はLINE・オンライン相談・メールで受け付けています。リリース時期が近づきましたらご案内します。",
  },
  {
    q: "旅費Oneは、何のサービスですか？",
    a: "旅費管理をひとつにするクラウドです。出張や移動の記録をアプリで残し、日当の計算と出張報告書の作成までつなげます。手入力の精算を、移動の事実から自動に近づけます。",
  },
  {
    q: "日当を出すと、なぜ手取りに効くのですか？",
    a: "一定の要件を満たす日当は、税法上非課税とされる場合があります。役員報酬を上げるより、手取りに残りやすいことがあります。ただし要件と可否は顧問税理士の判断が必要です。旅費Oneは、その判断の前提になる「いつ・どこへ動いたか」を残します。",
  },
  {
    q: "税務上、必ず認められるのですか？",
    a: "いいえ。旅費Oneは税務の保証をするものではありません。移動の事実をデータとして残す仕組みです。導入の可否や日当の設計は、税理士とあわせてご確認ください。",
  },
  {
    q: "私用の移動も記録されますか？",
    a: "移動ログは取得されます。Web画面で履歴を確認し、対象外の移動は除外できます。",
  },
  {
    q: "かんたん診断の数字は確定額ですか？",
    a: "いいえ。税率・保険料率は概算で、利用料を差し引いた目安です。日当が非課税として認められること、旅費規程の整備、出張の実態・記録が前提です。最終的な判断は顧問税理士にご確認ください。",
  },
];

export default function LogTrackLp() {
  const reduce = useReducedMotion();
  function scrollToDiagnostic(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    document.getElementById("diagnostic")?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }
  usePageMeta({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    keywords:
      "旅費One,旅費管理,出張管理,日当,出張報告書,GPS,Connect Box,コネクトボックス,リリース前",
    path: PAGE_PATH,
    ogTitle: PAGE_TITLE,
    ogDescription: PAGE_DESCRIPTION,
  });

  return (
    <main className="lt-page">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getRyohiOneServiceJsonLd()),
        }}
      />
      <section className="lt-hero" id="page-hero" aria-label="メインビジュアル">
        <div className="lt-hero__media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2400&q=80"
            alt=""
          />
          <div className="lt-hero__shade" />
        </div>
        <div className="lt-hero__copy">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <p className="lt-logo">旅費One</p>
            <p className="lt-status">リリース前｜事前相談受付中</p>
            <h1>
              旅費管理を、
              <br />
              ひとつにする。
            </h1>
            <p className="lt-hero__sub">
              出張・外勤の多い企業向け。
              <br />
              GPSで移動履歴を自動記録し、日当計算・出張報告まで効率化します。
              <br />
              現在はリリース準備中です。公開前のご相談も歓迎します。
            </p>
            <ul className="lt-chips">
              {chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="lt-hero__cta">
              <a
                className="btn btn--primary btn--large"
                href="#final-cta"
                data-cta-position="hero"
              >
                相談方法を見る
              </a>
              <a
                className="btn btn--secondary btn--large"
                href="#diagnostic"
                data-cta-position="hero"
                onClick={scrollToDiagnostic}
              >
                かんたん診断
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="lt-block" aria-labelledby="change-title">
        <FadeIn className="lt-wrap">
          <p className="section__label">Change</p>
          <h2 className="lt-section-title" id="change-title">
            出張精算、こう変わります
          </h2>
          <div className="lt-ba">
            <div className="lt-ba__head">
              <span className="lt-ba__label lt-ba__label--before">いま</span>
              <span />
              <span className="lt-ba__label lt-ba__label--after">旅費One導入後</span>
            </div>
            {beforeAfter.map((row) => (
              <div className="lt-ba__row" key={row.before}>
                <span className="lt-ba__before">{row.before}</span>
                <span className="lt-ba__arrow" aria-hidden="true" />
                <span className="lt-ba__after">{row.after}</span>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="lt-block lt-block--muted" aria-labelledby="example-title">
        <FadeIn className="lt-wrap">
          <p className="section__label">Example</p>
          <h2 className="lt-section-title" id="example-title">
            例えば、こんな運用に
          </h2>
          <div className="lt-example">
            <div className="lt-example__step">
              <span className="lt-example__n">01</span>
              <p>営業5名が月10回出張</p>
            </div>
            <span className="lt-example__down" aria-hidden="true">
              ↓
            </span>
            <div className="lt-example__step">
              <span className="lt-example__n">02</span>
              <p>移動履歴を自動記録</p>
            </div>
            <span className="lt-example__down" aria-hidden="true">
              ↓
            </span>
            <div className="lt-example__step">
              <span className="lt-example__n">03</span>
              <p>日当確認・報告書作成を一本化</p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="lt-why-band" aria-labelledby="why-title">
        <div className="lt-why-band__media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=2000&q=80"
            alt=""
          />
          <div className="lt-why-band__shade" />
        </div>
        <FadeIn className="lt-why-band__copy">
          <p className="section__label" id="why-title">
            Why
          </p>
          <h2 className="lt-section-title">
            日当の運用には、
            <br />
            移動の記録が重要です
          </h2>
          <p>
            出張日・訪問先・移動履歴などを記録として残すことで、出張実態を確認しやすい運用へ。
          </p>
          <p>
            一定の要件を満たす日当は、非課税とされる場合があります。旅費Oneは、その判断の前提になる「いつ・どこへ動いたか」をデータとして残します。
          </p>
          <p className="lt-note">
            税務の保証ではありません。可否は顧問税理士の判断です。
          </p>
        </FadeIn>
      </section>

      <section
        className="lt-block lt-block--muted"
        id="diagnostic"
        aria-labelledby="diagnostic-title"
      >
        <FadeIn className="lt-wrap">
          <p className="section__label">Diagnostic</p>
          <h2 className="lt-section-title" id="diagnostic-title">
            旅費日当で、年間いくら安くなる？
          </h2>
          <p className="lt-lead lt-lead--section">
            質問に答えていくだけで概算が出ます。人と話さずに、利用料を引いたあとの金額を確認できます。
          </p>
          <RyohiOneDiagnostic />
        </FadeIn>
      </section>

      <section className="lt-block" aria-labelledby="flow-title">
        <FadeIn className="lt-wrap">
          <p className="section__label">Flow</p>
          <h2 className="lt-section-title" id="flow-title">
            記録して、見て、出して、残す
          </h2>
          <ol className="lt-flow">
            {flow.map((s) => (
              <li key={s.n}>
                <img src={s.image} alt="" />
                <span>{s.n}</span>
                <strong>{s.title}</strong>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </FadeIn>
      </section>

      <section className="lt-block" aria-labelledby="faq-title">
        <FadeIn className="lt-wrap">
          <p className="section__label">FAQ</p>
          <h2 className="lt-section-title" id="faq-title">
            よくあるご質問
          </h2>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="lt-download lt-download--contacts" id="final-cta">
        <div className="lt-download__media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=2400&q=80"
            alt=""
          />
          <div className="lt-download__shade" />
        </div>
        <FadeIn className="lt-download__inner lt-download__inner--wide">
          <h2>
            リリース前のご相談も、
            <br />
            歓迎しています
          </h2>
          <p>
            移動の多さや日当・報告書の作り方など、ご都合のよい方法でお聞かせください。
          </p>
          <ConnectBoxContactCards
            className="lt-contact-grid"
            ctaPosition="footer"
          />
        </FadeIn>
      </section>
    </main>
  );
}
