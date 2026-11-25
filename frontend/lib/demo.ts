// SAMPLE DATA ONLY. Shown in the clearly-labelled demo workspace, never mixed with real metrics.
import type { AnalysisRow, DashboardData, Report, Repo, Usage } from "./types";

const P = "shop/payments.py::process_payment";
const step = (s: string, t: string, ev: string, rel = "calls") => ({ source_id: s, target_id: t, relation: rel, evidence: ev, resolution: "exact" });
const f = (id: string, name: string, file: string, path: any[], conf: "high" | "medium" | "low", test = false) => ({
  changed_node_id: P, affected_node_id: id, affected_name: name, affected_file: file, depth: path.length, path, confidence: conf,
  reason: `${name} reaches process_payment through ${path.length} dependency hop(s)`, is_test: test, status: "potential_impact" });

const co = "shop/orders.py::create_order", ck = "shop/orders.py::checkout", rf = "shop/refunds.py::refund";
const gc = "shop/payments.py::Gateway.charge", sub = "shop/subscriptions.py::renew", tc = "shop/tests/test_orders.py::test_checkout_paid";
const api_ = "shop/api.py::post_checkout";

export const demoReport: Report = {
  summary: { changed_elements: 1, potentially_affected: 7, recommended_tests: 1, coverage_gaps: 3 },
  changes: [{ node_id: P, kind: "modified", node_type: "function", file_path: "shop/payments.py", name: "process_payment" }],
  findings: [
    f(co, "create_order", "shop/orders.py", [step(co, P, "shop/orders.py:9 calls process_payment")], "high"),
    f(rf, "refund", "shop/refunds.py", [step(rf, P, "shop/refunds.py:5 calls process_payment")], "high"),
    f(gc, "Gateway.charge", "shop/payments.py", [step(gc, P, "shop/payments.py:9 calls process_payment")], "high"),
    f(sub, "renew", "shop/subscriptions.py", [step(sub, P, "shop/subscriptions.py:14 calls process_payment")], "high"),
    f(ck, "checkout", "shop/orders.py", [step(ck, co, "shop/orders.py:15 calls create_order"), step(co, P, "shop/orders.py:9 calls process_payment")], "medium"),
    f(tc, "test_checkout_paid", "shop/tests/test_orders.py", [step(tc, ck, "shop/tests/test_orders.py:5 calls checkout"), step(ck, co, "shop/orders.py:15 calls create_order"), step(co, P, "shop/orders.py:9 calls process_payment")], "medium", true),
    f(api_, "post_checkout", "shop/api.py", [step(api_, ck, "shop/api.py:22 calls checkout"), step(ck, co, "shop/orders.py:15 calls create_order"), step(co, P, "shop/orders.py:9 calls process_payment")], "medium"),
  ],
  explanations: {
    [co]: "create_order (shop/orders.py) may be affected by a change to process_payment. Evidence: shop/orders.py:9 calls process_payment. Confidence: high. This is a potential impact, not a confirmed defect.",
    [rf]: "refund passes a negative total into process_payment; the changed validation could alter refund behaviour. Confidence: high. Potential impact, not a confirmed defect.",
  },
  tests: [{ test_node_id: tc, test_name: "test_checkout_paid", file_path: "shop/tests/test_orders.py", reason: "Reaches changed code in 3 dependency hop(s)", covers: ["process_payment"] }],
  coverage_gaps: ["shop/refunds.py::refund", "shop/subscriptions.py::renew", "shop/payments.py::Gateway.charge"],
  unknowns: ["send_marketing line 9: `handler` — target could not be resolved statically (local variable, dynamic or missing)"],
  not_analyzed: ["web/checkout.ts"],
  limitations: ["Only Python is analyzed in this version.", "Test recommendations use static reachability, not runtime coverage."],
};

export const demoAnalyses: AnalysisRow[] = [
  { id: "demo-1", status: "complete", created_at: "2026-11-24T10:12:00Z", pr_number: 482, title: "Tighten payment validation", repository: "shop-backend", summary: demoReport.summary },
  { id: "demo-2", status: "complete", created_at: "2026-11-23T16:40:00Z", pr_number: 479, title: "Add retry to webhook sender", repository: "shop-backend", summary: { changed_elements: 2, potentially_affected: 3, recommended_tests: 2, coverage_gaps: 0 } },
  { id: "demo-3", status: "complete", created_at: "2026-11-22T09:05:00Z", pr_number: 31, title: "Refactor inventory reservation", repository: "inventory-svc", summary: { changed_elements: 5, potentially_affected: 11, recommended_tests: 4, coverage_gaps: 2 } },
  { id: "demo-4", status: "running", created_at: "2026-11-25T08:50:00Z", pr_number: 486, title: "Switch invoice numbering", repository: "shop-backend", summary: null },
];
export const demoRepos: Repo[] = [
  { id: "r1", name: "shop-backend", full_name: "acme/shop-backend", last_indexed_sha: "9f3c2ab", source: "github" },
  { id: "r2", name: "inventory-svc", full_name: "acme/inventory-svc", last_indexed_sha: "41be07d", source: "github" },
];
export const demoDashboard: DashboardData = { repositories: 2, analyses_completed: 3, changed_elements: 8, potentially_affected: 21, coverage_gaps: 5,
  feedback: { confirmed: 14, false_positive: 3 }, measured_precision: 14 / 17 };
export const demoUsage: Usage = { plan: "pro", period: "2026-11", analyses: 142, limits: { repositories: 10, analyses_per_month: 500 } };
