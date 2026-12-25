import { Navigate, useParams } from "react-router-dom";
import BackOfficeLp from "./lp/BackOfficeLp";

/** 廃止・一時非公開のLP。旧URLは Connect Box ハブへ集約 */
const RETIRED_LP_SLUGS = new Set([
  "web-marketing",
  "hr",
  "coaching",
  "strategy",
  "business-upgrade",
  "ryohi-one",
  "log-track",
]);

export default function LpPage() {
  const { slug } = useParams();

  if (slug && RETIRED_LP_SLUGS.has(slug)) {
    return <Navigate to="/connect-box" replace />;
  }

  switch (slug) {
    case "back-office":
      return <BackOfficeLp />;
    default:
      return <Navigate to="/connect-box" replace />;
  }
}
