import { motion, useReducedMotion } from "framer-motion";
import type { MouseEvent } from "react";
import BackOfficeDiagnostic from "../../components/BackOfficeDiagnostic";
import {
  IconCalendar,
  IconCheck,
  IconTrend,
  IconUsers,
} from "../../components/BackOfficeIcons";
import ConnectBoxLeadForm from "../../components/ConnectBoxLeadForm";
import FadeIn from "../../components/FadeIn";
import {
  CONNECT_BOX_EMAIL,
  CONNECT_BOX_TEL,
  CONNECT_BOX_TEL_DISPLAY,
  SITE_URL,
} from "../../constants";
import { usePageMeta } from "../../hooks/usePageMeta";

const PAGE_PATH = "/connect-box/ads/back-office";
const PAGE_TITLE =
  "ネットショップの運営代行｜商品登録・返信・設定｜月8万円から｜Connect Box";
const PAGE_DESCRIPTION =
  "ネットショップ（楽天・Amazonなど）の日々の作業を代行。戦略づくりはせず、商品登録・お客様への返信・設定作業を引き受けます。人選と品質管理あり。まずはご案内。";

function getEcOpsServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "ネットショップの運営代行",
    alternateName: [
      "EC運営代行",
      "楽天運営代行",
      "EC運用代行",
      "Amazon運営代行",
      "ネットショップ運営代行",
    ],
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}${PAGE_PATH}`,
    provider: {
      "@type": "Organization",
      name: "株式会社T-connect",
      url: `${SITE_URL}/`,
    },
    areaServed: "JP",
    serviceType: "ネットショップの運営代行",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "JPY",
      description: "2週間無料トライアル",
    },
  };
}

const signals = [
  {
    Icon: IconCheck,
    strong: "約束すること",
    text: "止めない運営を責任を持って回す",
  },
  {
    Icon: IconUsers,
    strong: "役割分担",
    text: "方針は御社、実行はConnect Box",
  },
  {
    Icon: IconTrend,
    strong: "確かめ方",
    text: "2週間は終わった件数と返信の速さ",
  },
];

const issues = [
  {
    n: "01",
    title: "商品登録が溜まる",
    body: "新しい商品や直しが残ったまま、棚が埋まらない",
    loss: "売れる機会が減る",
  },
  {
    n: "02",
    title: "返信が遅れる",
    body: "問い合わせやレビューへの返信が翌日以降になる",
    loss: "評価とリピートが落ちる",
  },
  {
    n: "03",
    title: "注文対応で止まる",
    body: "注文の処理に追われ、クーポンやページ直しが進まない",
    loss: "売り出しの準備が後回しになる",
  },
  {
    n: "04",
    title: "兼務で回しきれない",
    body: "社内の手が足りず、日々の作業が積み上がる",
    loss: "本業の時間が削られる",
  },
];

const levers = [
  {
    title: "お店を止めない",
    items: [
      "商品の登録・ページの修正",
      "在庫・価格・クーポンの設定",
      "注文後の決まった作業の補助",
    ],
  },
  {
    title: "お客様対応で評価を守る",
    items: [
      "問い合わせのいちばん最初の返信",
      "レビュー返信の型を決めて回す",
      "未処理の仕事を減らす",
    ],
  },
];

const resultMetrics = [
  {
    label: "未登録・修正待ち",
    before: "14件",
    after: "0件",
    hint: "商品登録・ページ修正（2週間の例）",
  },
  {
    label: "問い合わせの初回返信",
    before: "平均36時間",
    after: "平均8時間",
    hint: "返信までの時間",
  },
  {
    label: "未返信のレビュー",
    before: "11件",
    after: "0件",
    hint: "評価を守る返信",
  },
  {
    label: "クーポン設定",
    before: "0件",
    after: "3件完了",
    hint: "売り出し準備の後回し解消",
  },
];

const compareRows = [
  {
    other: "売り方の戦略まで全部任せる会社",
    ours: "方針は御社。日々の運営作業を責任を持って回す",
  },
  {
    other: "安さ勝負のフリーランス／何でも屋",
    ours: "人選と、経験のある品質管理で守る",
  },
  {
    other: "誰が来るか分からないまま開始",
    ours: "担当者と顔合わせしてから開始",
  },
  {
    other: "フォロワーなど大きな成果の約束だけ",
    ours: "2週間で終わった件数と返信の速さを見せる",
  },
];

const fitYes = [
  "売り方の方針はあるが、登録・返信・設定の手が足りない",
  "ネットショップの日々の作業を、社内だけで抱えきれない",
  "安さより、人選と品質管理が欲しい",
];

const fitNo = [
  "売上目標から戦略・デザインまで全部任せたい",
  "フォロワー増やSNSの投稿づくりだけが目的",
  "とにかくいちばん安い外注で人を揃えたい",
];

const trustPoints = [
  {
    title: "方針は御社、作業はConnect Box",
    body: "企画や方針は御社が決めます。商品登録・返信・設定など、日々の運営作業を責任を持って回します。",
  },
  {
    title: "マーケ経験のある担当が品質を見る",
    body: "現場の作業を、マーケティング経験のある品質管理の担当が全件で確認します。",
  },
  {
    title: "人材業界の経験がある代表が人選",
    body: "経験はあるのに市場に出てこない方に届く母集団から、仕事の近さで人選します。",
  },
  {
    title: "担当者と顔合わせしてから開始",
    body: "実際に対応する人と先に会えます。交代する場合も、後任の手配と引き継ぎは弊社で行います。",
  },
];

const salesTasks = [
  "商品の登録・ページの修正",
  "在庫・価格の更新",
  "クーポン・キャンペーンの設定",
  "問い合わせの初回対応",
  "レビューへの返信",
  "注文後の決まった作業",
];

const steps = [
  { title: "相談", body: "止まっている作業と、見る数字を伺います" },
  { title: "顔合わせ", body: "担当者と手順・権限を合わせます" },
  { title: "無料2週間", body: "動かして、終わった件数と返信の速さを見ます" },
  { title: "振り返り", body: "続けるかその場で判断" },
];

const faqs = [
  {
    q: "ひとことで言うと、何のサービスですか？",
    a: "ネットショップ（楽天・Amazonなど）の日々の作業を、代わりにやるサービスです。商品登録、お客様への返信、クーポンなどの設定を引き受けます。売り方の戦略づくりはしません。",
  },
  {
    q: "よくある運営代行と何が違いますか？",
    a: "売り方の戦略まで全部引き受ける会社ではありません。方針は御社、作業はConnect Box。安さ勝負ではなく、人選と品質管理が軸です。",
  },
  {
    q: "戦略や企画も作ってもらえますか？",
    a: "基本はしません。方針・企画は御社、手を動かす作業はConnect Boxです。どこまでを作業に含めるかは、開始前に範囲を決めます。",
  },
  {
    q: "なぜ無料でできるのですか？",
    a: "説明だけでは価値が伝わらないからです。2週間・稼働10〜20時間まで、有料開始後と同じ密度で動かします。合うかどうかを、終わった件数や返信の速さで判断していただくための期間です。",
  },
  {
    q: "誰が担当しますか？",
    a: "作業は経験のある担当者、品質の確認はマーケ経験のある担当が入ります。人選は人材業界の経験がある代表が関与し、開始前に顔合わせします。",
  },
  {
    q: "楽天やAmazonなどの経験はありますか？",
    a: "案件ごとに、仕事の近さで人選します。使う画面・権限・手順は開始前に合わせ、顔合わせ後に着手します。",
  },
  {
    q: "情報の扱い（秘密保持）は？",
    a: "ご契約時に秘密保持契約を結び、情報の取り扱いルールに沿って管理します。必要な権限・ツールだけをお預かりします。",
  },
  {
    q: "本当に無料ですか？",
    a: "はい。2週間・稼働10〜20時間まで無料です。無料のときだけ手厚い、ということはありません。",
  },
  {
    q: "掲載の数字は実績保証ですか？",
    a: "いいえ。開始後のレポートのイメージです。お店の規模や作業量により変わります。先に見る数字を決めてから動かします。",
  },
  {
    q: "料金の目安は？",
    a: "続ける場合は月額8万円〜（税別／月20時間相当・時間単価4,000円換算）。全部おまかせの運営会社ではなく、作業時間の枠です。何に何時間使うかは見積で明示します。最低契約期間はありません。",
  },
  {
    q: "いきなり話すのは不安です",
    a: "先に無料簡易診断で、強化すべき領域だけ確認できます。人と話さずに結果が出ます。",
  },
];

/** 広告専用LP（/connect-box/ads/back-office・noindex） */
export default function BackOfficeAdsLp() {
  const reduce = useReducedMotion();

  usePageMeta({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    keywords:
      "ネットショップ運営代行,EC運営代行,楽天運営代行,Amazon運営代行,商品登録 代行,無料トライアル,Connect Box",
    path: PAGE_PATH,
    noindex: true,
    ogTitle: PAGE_TITLE,
    ogDescription: PAGE_DESCRIPTION,
  });

  function scrollToDiagnostic(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    document.getElementById("diagnostic")?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getEcOpsServiceJsonLd()),
        }}
      />

      <section
        className="bo-hero"
        id="page-hero"
        aria-label="メインビジュアル"
      >
        <div className="bo-hero__bg" aria-hidden="true">
          <img
            className="bo-hero__photo"
            src="/connect-box/lp/ec-hero-ops.jpg"
            alt=""
            width={1600}
            height={900}
            fetchPriority="high"
          />
          <span className="bo-hero__veil" />
        </div>
        <div className="bo-hero__content">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="bo-hero__brand">Connect Box.</p>
            <p className="bo-hero__eyebrow">ネットショップの運営代行</p>
            <h1 className="bo-hero__title">
              ネットショップの日々の作業を、
              <br />
              <span className="bo-hero__price">月8万円から。</span>
            </h1>
            <p className="bo-hero__hook">
              売上の土台になる運営作業を、止めずに回します。
            </p>
            <p className="bo-hero__lead">
              楽天やAmazonなどのお店で、商品登録・お客様への返信・設定作業を代わりに進めます。経験のある担当が品質を見守り、人材業界の経験がある代表が人選します。
              <br />
              <strong>まずはご案内だけ。</strong>
              合うかどうかは、そのあとで判断できます。
            </p>
            <ul className="bo-hero__points">
              <li>方針は御社のまま</li>
              <li>担当者と顔合わせ</li>
              <li>2週間は終わった件数で確認</li>
            </ul>
            <div className="cta-row bo-hero__cta">
              <a
                className="btn btn--primary btn--large"
                href="#final-cta"
                data-cta-position="hero"
              >
                ご案内を受け取る
              </a>
              <a
                className="btn btn--secondary btn--large"
                href="#diagnostic"
                data-cta-position="hero"
                onClick={scrollToDiagnostic}
              >
                1分で簡易診断
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bo-signals" aria-label="このページで伝えたいこと">
        <div className="bo-signals__inner">
          {signals.map(({ Icon, strong, text }) => (
            <p key={strong}>
              <Icon className="bo-signals__icon" />
              <span className="bo-signals__text">
                <strong>{strong}</strong>
                <span>{text}</span>
              </span>
            </p>
          ))}
        </div>
      </section>

      <section className="section bo-empathy" aria-labelledby="empathy-title">
        <FadeIn className="section__inner bo-empathy__grid">
          <figure className="bo-empathy__visual">
            <img
              src="/connect-box/lp/ec-pain-backlog.jpg"
              alt="注文対応と未処理の仕事に追われる担当者"
              width={1600}
              height={900}
              loading="eager"
            />
          </figure>
          <div>
            <p className="section__label">Reality</p>
            <h2 className="section__title" id="empathy-title">
              手が足りない。
              <br />
              でも、お店は止められない。
            </h2>
            <p className="section__lead">
              商品登録、レビュー返信、クーポン設定、注文後の決まった作業。どれも小さく見える。でも止まると、棚と評価から削られていきます。
            </p>
            <p className="bo-empathy__quote">
              欲しいのは「安い外注」ではなく、日々の作業を任せられる相手です。
            </p>
          </div>
        </FadeIn>
      </section>

      <section className="section section--muted" aria-labelledby="fit-title">
        <FadeIn className="section__inner">
          <p className="section__label">Fit</p>
          <h2 className="section__title" id="fit-title">
            向いている会社／向いていない会社
          </h2>
          <p className="section__lead">
            ひとことで言うと「ネットショップ運営の実行パートナー」です。全部おまかせの会社を探している方には合いません。
          </p>
          <div className="bo-fit">
            <div className="bo-fit__card bo-fit__card--yes">
              <h3>向いている</h3>
              <ul>
                {fitYes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="bo-fit__card bo-fit__card--no">
              <h3>向いていない</h3>
              <ul>
                {fitNo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="section" aria-labelledby="compare-title">
        <FadeIn className="section__inner">
          <p className="section__label">Difference</p>
          <h2 className="section__title" id="compare-title">
            よくある運営代行との違い
          </h2>
          <p className="section__lead">
            月8万円は安さ勝負の金額ではありません。日々の運営を止めない体制にお金をかける設計です。
          </p>
          <div className="bo-compare" role="table" aria-label="他社との違い">
            <div className="bo-compare__head" role="row">
              <span role="columnheader">よくある運営代行</span>
              <span role="columnheader">Connect Box</span>
            </div>
            {compareRows.map((row) => (
              <div className="bo-compare__row" role="row" key={row.ours}>
                <span role="cell">{row.other}</span>
                <span role="cell">{row.ours}</span>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="section section--muted" aria-labelledby="issue-title">
        <FadeIn className="section__inner">
          <p className="section__label">Issue</p>
          <h2 className="section__title" id="issue-title">
            売上が落ちる前に、作業が止まっている
          </h2>
          <p className="section__lead">
            どれも「誰かがやればいい」仕事。でも社内の手が足りないと、ネットショップの運営から先に止まります。
          </p>
          <ul className="bo-issue-list">
            {issues.map((item) => (
              <li key={item.n}>
                <span className="bo-issue-list__n">{item.n}</span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.body}</span>
                  <em>{item.loss}</em>
                </div>
              </li>
            ))}
          </ul>
        </FadeIn>
      </section>

      <section
        className="section section--ink"
        aria-labelledby="mechanism-title"
      >
        <FadeIn className="section__inner">
          <div className="bo-story-split">
            <div>
              <p className="section__label">Why it pays</p>
              <h2 className="section__title" id="mechanism-title">
                なぜ、売上が守れるのか
              </h2>
              <p className="section__lead">
                売り方の判断は御社に残したまま、出品とお客様対応だけを止めません。
              </p>
            </div>
            <figure className="bo-story-split__visual">
              <img
                src="/connect-box/lp/ec-hero-ops.jpg"
                alt="商品管理画面で登録・更新を進める作業のイメージ"
                width={1600}
                height={900}
                loading="lazy"
              />
            </figure>
          </div>
          <div className="bo-formula" aria-label="売上は出品更新とお客様対応の掛け算">
            <div className="bo-formula__box">
              <IconTrend className="bo-formula__icon" />
              <span className="bo-formula__label">売上を守る</span>
            </div>
            <span className="bo-formula__op" aria-hidden="true">
              =
            </span>
            <div className="bo-formula__box">
              <IconCalendar className="bo-formula__icon" />
              <span className="bo-formula__label">出品・更新</span>
            </div>
            <span className="bo-formula__op" aria-hidden="true">
              ×
            </span>
            <div className="bo-formula__box">
              <IconCheck className="bo-formula__icon" />
              <span className="bo-formula__label">お客様対応</span>
            </div>
          </div>
          <div className="bo-levers">
            {levers.map((block) => (
              <div key={block.title} className="bo-levers__col">
                <h3>{block.title}</h3>
                <ul>
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="section" aria-labelledby="result-title">
        <FadeIn className="section__inner">
          <p className="section__label">Result</p>
          <h2 className="section__title" id="result-title">
            2週間後に見るのは、この数字です
          </h2>
          <p className="section__lead">
            フォロワーではありません。残っていた仕事が減ったか、返信は速くなったかで判断します。
          </p>
          <div className="bo-result-split">
            <figure className="bo-photo bo-photo--flush">
              <img
                src="/connect-box/lp/ec-report-desk.jpg"
                alt="終わった件数と返信の速さを確認する資料のイメージ"
                width={1600}
                height={900}
                loading="lazy"
              />
            </figure>
            <div className="bo-report">
              <div className="bo-report__chrome">
                <span className="bo-report__dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <p className="bo-report__title">2週間レポート（例）</p>
                <p className="bo-report__meta">Connect Box. ／ ネットショップ運営</p>
              </div>
              <ul className="bo-metrics">
                {resultMetrics.map((m) => (
                  <li key={m.label}>
                    <p className="bo-metrics__hint">{m.hint}</p>
                    <p className="bo-metrics__label">{m.label}</p>
                    <p className="bo-metrics__change">
                      <span>{m.before}</span>
                      <span aria-hidden="true">→</span>
                      <strong>{m.after}</strong>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="bo-note bo-note--emphasis">
            ※ 数字はイメージです。開始前に見る数字と目標を決め、同じ形式で共有します。保証ではありません。
          </p>
        </FadeIn>
      </section>

      <section className="section section--muted" id="trial" aria-labelledby="trial-title">
        <FadeIn className="section__inner">
          <p className="section__label">Next step</p>
          <h2 className="section__title" id="trial-title">
            いきなり始めなくて大丈夫です
          </h2>
          <p className="section__lead">
            まずは会社概要・進め方・料金目安をお送りします。説明だけでは信じにくい場合は、そのあとに2週間無料で動かす選択もできます。
          </p>
          <ul className="bo-trial-rules">
            <li>最初はご案内だけ（無理な勧誘はありません）</li>
            <li>合う場合のみ、2週間無料（稼働10〜20時間まで）へ</li>
            <li>見る数字を先に決め、最終日に振り返り（決裁者の同席をお願いします）</li>
          </ul>
          <div className="cta-row" style={{ marginTop: "1.5rem" }}>
            <a
              className="btn btn--primary btn--large"
              href="#final-cta"
              data-cta-position="trial"
            >
              ご案内を受け取る
            </a>
          </div>
        </FadeIn>
      </section>

      <section className="section" aria-labelledby="offer-title">
        <FadeIn className="section__inner">
          <p className="section__label">Scope</p>
          <h2 className="section__title" id="offer-title">
            代わりにやる作業
          </h2>
          <p className="section__lead">
            この範囲が中心です。売り方の戦略づくりや、SNSの投稿づくりの丸投げではありません。
          </p>
          <div className="service-grid">
            {salesTasks.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </FadeIn>
      </section>

      <section
        className="section section--muted"
        id="diagnostic"
        aria-labelledby="diagnostic-title"
      >
        <FadeIn className="section__inner bo-diag-section">
          <p className="section__label">Free Diagnostic</p>
          <h2 className="section__title" id="diagnostic-title">
            話す前に、強化ポイントを知る
          </h2>
          <p className="section__lead">
            4問・約1分。人と話さずに結果が出ます。案内が必要なら、そのあと連絡先だけ送れます。
          </p>
          <BackOfficeDiagnostic
            leadSource="back_office_ads_diagnostic"
            softGuide
          />
        </FadeIn>
      </section>

      <section className="section" aria-labelledby="flow-title">
        <FadeIn className="section__inner">
          <p className="section__label">Process</p>
          <h2 className="section__title" id="flow-title">
            相談から判断まで、4ステップ
          </h2>
          <ol className="bo-steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{s.title}</strong>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </FadeIn>
      </section>

      <section
        className="section section--muted"
        aria-labelledby="trust-title"
      >
        <FadeIn className="section__inner">
          <div className="bo-story-split bo-story-split--reverse">
            <div>
              <p className="section__label">People</p>
              <h2 className="section__title" id="trust-title">
                誰がやり、どう守るか
              </h2>
              <p className="section__lead">
                月8万円は安さ勝負の金額ではありません。「誰が来るのか」が分からないまま始めさせません。
              </p>
            </div>
            <figure className="bo-story-split__visual">
              <img
                src="/connect-box/lp/ec-meet-kickoff.jpg"
                alt="開始前に担当者と顔合わせ・手順確認するイメージ"
                width={1600}
                height={900}
                loading="lazy"
              />
            </figure>
          </div>
          <ul className="bo-trust-list">
            {trustPoints.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </FadeIn>
      </section>

      <section className="section" aria-labelledby="price-title">
        <FadeIn className="section__inner">
          <p className="section__label">Pricing</p>
          <h2 className="section__title" id="price-title">
            料金
          </h2>
          <p className="section__lead">
            全部おまかせの運営費ではなく、作業時間の枠です。何に何時間使うかを見積で明示します。
          </p>
          <div className="bo-price">
            <div className="bo-price__card bo-price__card--focus">
              <p className="bo-price__label">まずは</p>
              <p className="bo-price__amount">
                2週間
                <span>0円</span>
              </p>
            </div>
            <div className="bo-price__card">
              <p className="bo-price__label">続ける場合</p>
              <p className="bo-price__amount">
                月額
                <span>8万円〜</span>
              </p>
              <p className="bo-price__note">税別／月20時間相当から・最低契約なし</p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="section section--muted" aria-labelledby="faq-title">
        <FadeIn className="section__inner">
          <p className="section__label">FAQ</p>
          <h2 className="section__title" id="faq-title">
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

      <section
        className="final-cta"
        id="final-cta"
        aria-labelledby="cta-title"
      >
        <FadeIn className="final-cta__inner final-cta__inner--wide">
          <h2 id="cta-title">
            まずはご案内を、
            <br />
            受け取ってください
          </h2>
          <p>
            会社名とメールだけで結構です。会社概要・進め方・料金目安・作業の範囲の目安もお送りします。
          </p>
          <p className="bo-note">営業電話はしません。まずは内容で比較してください。</p>

          <div className="bo-cta-forms">
            <div className="bo-cta-forms__block" id="inquiry">
              <h3>ご案内を受け取る</h3>
              <p>
                電話番号は任意です。送信後、メールでご案内します。
              </p>
              <ConnectBoxLeadForm
                mode="inquiry"
                leadSource="back_office_ads_inquiry"
                ctaPosition="inquiry_form"
                mailKind="広告LP・ネットショップ運営代行・ご案内"
                buttonLabel="ご案内を受け取る"
                note="会社概要・進め方・料金目安もお送りします。ご入力内容はご案内以外に使いません。"
                successBody="受付ました。追ってメールでも詳細をご案内します。"
              />
              <p className="bo-cta-alt">
                <a
                  href="#diagnostic"
                  data-cta-position="footer_secondary"
                  onClick={scrollToDiagnostic}
                >
                  話す前に、1分で簡易診断を見る →
                </a>
              </p>
              <p className="bo-cta-soft">
                フォーム以外はこちら：
                <a
                  href={`mailto:${CONNECT_BOX_EMAIL}`}
                  data-cta-position="footer_email"
                >
                  メール（{CONNECT_BOX_EMAIL}）
                </a>
                <span aria-hidden="true"> ／ </span>
                <a
                  href={`tel:${CONNECT_BOX_TEL}`}
                  data-cta-position="footer_tel"
                >
                  電話（{CONNECT_BOX_TEL_DISPLAY}）
                </a>
              </p>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
