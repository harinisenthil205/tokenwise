# Test Plan

## Automated cost-engine tests
The Vitest suite in `src/lib/cost-engine.test.ts` covers:
1. Input/output token arithmetic.
2. Non-negative optimized estimate.
3. Annual savings calculation.
4. Zero cache/batch share behaviour.
5. Savings cannot exceed baseline.
6. Multiple-workload aggregation.
7. Zero-request edge case.
8. 100% cache/batch edge case.

## Required additional tests before production
9. **No double counting:** assert each lever is applied to residual spend in sequence and total savings do not exceed baseline.
10. **LLM schema validation:** valid extracted JSON passes Zod; invalid provider/task/range fails.
11. **LLM failure fallback:** timeout, malformed JSON and provider error leave manual form usable.
12. **Privacy:** public report serialization excludes email and company fields.
13. **Rate limiting:** repeated intake requests are throttled by IP/user.
14. **Daily spend cap:** server refuses LLM calls once the configured daily budget is reached.

## Manual QA checklist
- [ ] Multiple workloads can be added and removed.
- [ ] Refresh preserves manual workload values.
- [ ] Model/provider changes update estimate.
- [ ] Empty and extreme values are handled.
- [ ] AI intake requires review and manual fallback works.
- [ ] Shared report does not reveal email/company.
- [ ] Mobile layout works at 375px width.
- [ ] `npm run lint`, `npm test`, and `npm run build` pass.

Record actual outcomes, environment and date. Never mark a test passed unless it was run.
