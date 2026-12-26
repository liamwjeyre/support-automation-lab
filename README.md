# Support Automation Lab

**Enterprise operations · AI enablement · n8n orchestration · human-in-the-loop review**

Liam Worthington-Eyre | Independent, AI-assisted portfolio prototype

[Explore the interactive demonstration](https://liamwjeyre.github.io/support-automation-lab/)

## Run the workflow yourself

[Step-by-step live pilot guide](LIVE_PILOT.md) · [No-credential n8n acceptance workflow](workflow-acceptance.json) · [Branching workflow](workflow.json) · [Optional Claude workflow](workflow-claude-optional.json). The acceptance workflow emits the actual counts and internal-guidance leakage check when executed inside an n8n instance. Run `node acceptance-test.js` after building to exercise its Code nodes in a local fixture shim. A genuine n8n runtime execution is still pending.

## Personal project case study

[Read the full case study](https://liamwjeyre.github.io/support-automation-lab/case-study.html) · [Open the interactive prototype](https://liamwjeyre.github.io/support-automation-lab/)

**Automate repetitive preparation, not specialist accountability.**

- **Business problem:** Enterprise specialists spend time establishing context, selecting the right knowledge and preparing a response or routing decision. Removing every human check might create speed at the expense of accuracy, security and appropriate escalation.
- **Experience informing the design:** As an enterprise support manager at Shopify, I developed tools for ticket SWOT analysis and personal queue handling, alongside other AI-enabled internal solutions. My experience leading specialists gives me a practical view of how preparation, routing, coaching and judgment fit together. I do not present that this portfolio workflow is a production customer-facing agent.
- **Solution decision:** The prototype separates classification, grounding, draft preparation and human review. Instead of making a live model the decision-maker, I chose deterministic policy gates first: urgent or security-sensitive issues are held for specialist escalation and unsupported cases are clarified. An importable n8n reference workflow illustrates orchestration; the optional Claude integration is isolated and requires explicit configuration.
- **Enterprise implementation proposal:** Select a low-risk request category, agree approved knowledge and exclusions, and collect a representative baseline. Run the automation in shadow mode with no customer sends; have specialists compare suggested routes and drafts with their normal decisions. Pilot assisted preparation only after agreed quality, escalation and privacy checks; monitor exceptions and maintain a rollback path before any expansion.
- **Success measures:** Preparation effort, Routing and accuracy, Customer experience, Net operational value.

**Prototype evidence (not production results):** The synthetic test set contains 12 requests: 7 grounded draft-review routes, 4 urgent escalations and 1 clarification, with 0 customer sends. All matched their constructed expected route. These are fixture results, not measured production accuracy. Local workflow logic is tested; live n8n execution and live Claude generation remain unverified.

## Business objective

Reduce repetitive support preparation while retaining specialist accountability. This fictional pilot classifies incoming requests, checks policy gates, retrieves approved knowledge, prepares grounded response templates and routes each item to human review. Critical incidents, security signals and suspicious instructions are escalated without drafting. Unsupported requests receive a clarification draft. No customer message is ever sent.

## What to explore

- Review 12 fictional enterprise tickets and inspect the routing rationale, knowledge source and suggested draft. Simulate approval, rejection or escalation, and export a session audit.
- Explore the n8n orchestration and download the workflow JSONs.
- Model potential capacity released using adjustable volume, preparation time, eligibility and adoption assumptions.
- Inspect fixture evaluation, governance boundaries and model candidate validation examples.

## Run the credential-free n8n workflow

1. Download [workflow.json](workflow.json).
2. In your own n8n instance, import the JSON into the workflow editor (see [official import documentation](https://docs.n8n.io/workflows/export-import/)). Keep the workflow inactive.
3. Execute the manual trigger and inspect the three terminal queues: draft review (7), urgent escalation (4), clarification (1). All 12 are held; 0 customer sends.

```mermaid
flowchart LR
 A[Manual trigger] --> B[Load fictional tickets]
 B --> C[Sanitise and classify]
 C --> D{Critical or security?}
 D -->|Yes| E[Urgent human escalation]
 D -->|No| F{Evidence available?}
 F -->|Yes| G[Grounded draft review]
 F -->|No| H[Clarification review]
```

Eight built-in Manual Trigger, Code and If nodes. No API credentials, webhook, external call or customer-send node. The browser demo implements matching policy logic with simulated reviewer decisions, not a hosted n8n instance.

## Optional Claude extension

[workflow-claude-optional.json](workflow-claude-optional.json) demonstrates a separate, inactive HTTP Request integration for one synthetic eligible request. It intentionally stops before any API call until an authorised model ID is configured.

- Replace the model placeholder in Prepare synthetic model request with a current approved Claude model ID.
- Configure an n8n Header Auth credential in the Claude Messages API node: header name `x-api-key`, API key stored securely in n8n. Never put secrets in workflow JSON or GitHub.
- API calls may incur provider charges. Run manually only in an authorised test environment with fictional data.
- Model output must have the expected JSON shape and source ID and pass coarse policy checks. Invalid candidates fall back to the original template; HTTP errors stop the workflow. Every output remains held for reviewer accuracy assessment.

See [n8n HTTP Request docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/) and [Claude Messages API docs](https://platform.claude.com/docs/en/api/messages). The provider workflow has not been executed against a live model or verified in a running n8n instance; local tests exercised Code node logic and mocked API responses.

## Synthetic evaluation

| Metric | Fixture result |
|---|---:|
| Requests | 12 |
| Grounded drafts | 7 |
| Urgent escalations | 4 |
| Clarifications | 1 |
| Expected route and category agreement | 12/12 |
| Customer sends | 0 |

Hand-built fixture results are not production accuracy. A scenario with 2,000 monthly cases, 50% eligibility, 60% adoption and 12 vs 5 minutes preparation and review illustrates 70 hours of potential monthly capacity release. No input is an actual Shopify metric. Capacity is not guaranteed financial savings.

## Governance and pilot plan

Use authorised inputs and versioned knowledge. Basic regex redaction is illustrative, not comprehensive DLP. Production requires RBAC, secure credentials, privacy review, quality and urgent-route acceptance criteria, monitoring, rate limits, retries, duplicate protection, durable audit and explicit human approval. Model schema checks do not prove factuality. Start with a low-risk category and measure baseline preparation time, routing accuracy, quality, review effort, reopen rates, adoption and net value before scaling.

## Project files

- index.html: standalone interactive demo (no dependencies; both workflow downloads embedded).
- workflow.json: credential-free n8n export.
- workflow-claude-optional.json: optional, credential-required model integration.

- [engine.js](engine.js): reusable routing, sanitisation, draft, evaluation and capacity logic.
- [ui-template.html](ui-template.html): browser interface template.
- [build.js](build.js): reproducible generator for the demo and two workflow exports.
- [test.js](test.js): policy, workflow structure, exported Code node logic, model response guard and scenario tests.
- [test-ui.js](test-ui.js): simulated DOM interaction tests.
- [test-browser.js](test-browser.js): optional real-browser checks (requires Playwright and Chromium).

## Build and test locally

Requires Node.js 18+ for the development commands. The generated `index.html` can be opened in a browser without installation.

```bash
node build.js
node test.js
node test-ui.js
```

The local automated policy and DOM tests pass. The live GitHub Pages demo has also been manually checked for escalation acknowledgement, workflow navigation, scenario results and evaluation. For the optional browser test, install Playwright separately and supply an existing Chromium executable via `CHROMIUM_PATH` if it is not at `/usr/bin/chromium`. The full automated Chromium test has not been run here. Actual n8n execution and live Claude integration remain unverified.

The prototype was developed with AI assistance, and uses no confidential employer code, employee information, real customer data or secrets.

## Visual assets

Project-specific vector artwork, SVG navigation icons, favicons and social preview graphics are maintained in the central [portfolio assets directory](https://github.com/liamwjeyre/liamwjeyre.github.io/tree/main/assets). The published project uses the sibling <code>../assets/</code> path on GitHub Pages; for a fully offline visual preview, place that directory alongside the cloned project folder (the application logic remains independent of the artwork).

### Customer-facing copy

Internal policy guidance is kept separate from customer-facing templates. Tests verify all seven review-route drafts and reject obvious leaked instructions in model candidates. All responses remain held for specialist review; this is not a live n8n or Claude deployment.
