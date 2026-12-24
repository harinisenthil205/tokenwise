# Unit Economics

## Proposed packaging hypothesis
A free tier can support one-off workload estimates and a limited number of saved reports. A future Team plan could be priced per workspace or monthly subscription and include multiple projects, durable report history, scheduled refreshes, team sharing and evaluation workflows. Pricing should be tested with buyers; no willingness-to-pay evidence is assumed here.

## Cost drivers
The main variable cost in the MVP is LLM extraction. Deterministic calculation is inexpensive and runs in the application server. Production costs also include hosting, database storage, email delivery, logging/monitoring and customer support. Avoid calling an LLM for deterministic arithmetic. Cache identical intake requests only where privacy and freshness rules permit.

## Gross margin model
For a subscription, gross profit is revenue less directly attributable hosting, database, email, LLM API and support costs. Gross margin = (revenue − direct cost) / revenue. Model per active workspace and per report, not only per registered account. Heavy AI extraction users may cost more than light users, so use fair-use limits or charge for high-volume features.

## Spend controls
- Enforce a server-side daily LLM budget, not merely a client-side counter.
- Cap input length and output tokens.
- Use the smallest extraction model that meets structured extraction quality.
- Apply per-IP and per-account rate limits.
- Alert on abnormal usage and provider billing spikes.
- Keep API keys server-side and rotate exposed credentials.

## Example worksheet (illustrative only)
Assume a hypothetical Team subscription of $49/month. If direct monthly service cost is $8 per active team, gross profit is $41 and gross margin is 83.7%. This is a scenario, not a proposed validated price or measured cost. Replace assumptions with observed cloud, email, LLM and support costs.

## Key sensitivities
The model is sensitive to AI extraction calls per report, report retention, email volume, support burden and conversion to paid plans. Track cost per activated workspace and contribution margin by cohort before committing to a pricing model.
