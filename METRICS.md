# Product Metrics

## North-star metric
Monthly workload spend reviewed with a verified optimization decision. This is closer to customer value than signups or page views.

## Funnel
- Landing page visit → workload started.
- Workload started → estimate generated.
- Estimate generated → report saved/shared.
- Report shared → evaluation or follow-up requested.
- Evaluation → production optimization confirmed.

## Activation
A user is activated when they enter at least one workload, review the assumptions and view the cost breakdown. Track activation rate by acquisition source and workload type.

## Quality and trust
Track percentage of AI extractions edited by users, extraction validation failures, price-source freshness, recommendation acceptance, quality regression reports and estimates later found materially inaccurate.

## Reliability and cost
Track API error rate, p95 response time, intake tokens per request, LLM cost per report, daily spend against the hard budget, report-save failures and email delivery failures.

## Guardrails
Do not optimize solely for estimated savings. Track user-reported quality, latency, reliability and support burden. Keep personal data out of public reports. Set a clear retention and deletion policy.

## Instrumentation plan
Use privacy-conscious event names such as `workload_created`, `estimate_generated`, `report_shared` and `evaluation_started`. Do not log raw prompts, API keys, email addresses or customer workload content unless explicitly needed and consented.
