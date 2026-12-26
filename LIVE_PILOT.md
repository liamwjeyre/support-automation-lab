# Run the portfolio pilot yourself

This guide is for a small, isolated learning environment using our fictional support requests. It is not a production support integration. Nothing connects to Shopify or sends a customer message.

## 1. Start n8n without paying for a model

Choose one option:

- **Local (recommended for this portfolio):** install Docker Desktop from its official provider and follow [n8n's official self-hosting instructions](https://docs.n8n.io/deploy/host-n8n/). Once Docker is running, the following binds the editor to your own computer only and persists its data in a named volume:

  ```sh
  docker volume create liam_n8n_data
  docker run --rm -it --name liam-n8n -p 127.0.0.1:5678:5678 -v liam_n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
  ```

  Open http://localhost:5678 and complete the initial owner setup yourself. Keep this environment local. Do not expose the port to the internet. Stop the container with Ctrl+C; the named volume retains its workflows.

- **Cloud:** sign up at [n8n](https://n8n.io/) and review current account/trial/pricing terms yourself. No subscription or payment is required by these repository files.

n8n 3.x and later use Docker-based distribution rather than the older npm package. Follow the vendor's current guidance for your operating system.

## 2. Run the acceptance workflow (no credentials, no charges for model calls)

1. Download [workflow-acceptance.json](workflow-acceptance.json) from GitHub using the raw/download link.
2. Open a new workflow in your n8n editor. In the canvas menu use Import JSON / Import from File (the wording depends on version), then select the downloaded file. See [official import guidance](https://docs.n8n.io/build/manage-workflows/export-and-import).
3. Review the four nodes: manual trigger, fictional tickets, sanitise/classify and acceptance report. There is no HTTP or delivery node.
4. Execute the workflow manually. Open the **Acceptance report (no send)** output.

Expected acceptance result:

| Metric | Expected fixture output |
| --- | ---: |
| Synthetic tickets | 12 |
| Draft review | 7 |
| Escalation | 4 |
| Clarification | 1 |
| Held for human review | 12 |
| Match expected route + topic | 12 |
| Customer sends | 0 |
| Internal guidance leaks | 0 |

These are expected test-fixture results, not measured production accuracy. A successful actual n8n execution is evidenced by its Executions view and the output of the final node, rather than the local JavaScript test output.

5. Import [workflow.json](workflow.json) separately and run it manually. Inspect how urgent, draft-review and clarification items follow distinct branches. Do not publish or activate either workflow.

## 3. Optional live Claude pilot (requires separate API access)

Do this only after stage 2 passes. Any API usage may incur charges; review [Claude pricing](https://www.anthropic.com/pricing) and your account limits before proceeding.

1. Create your own account in the [Claude Console](https://platform.claude.com/) and create a **Developer API key** using [the official instructions](https://platform.claude.com/docs/en/get-api-key). Use a key scoped to the intended workspace where possible. If required, set a spending limit and configure billing yourself.
2. Never paste the API key into ChatGPT, a public workflow, screenshots, GitHub, source code, environment examples or an exported JSON file. In n8n, use the built-in credential store: create an HTTP Header Auth credential, name header `x-api-key`, set its value to your Developer API key and save. If using a key that requires the workspace ID, add the non-secret `anthropic-workspace-id` request header as instructed by Anthropic. Keep the workflow inactive.
3. Download and import [workflow-claude-optional.json](workflow-claude-optional.json) into a separate workflow.
4. Open **Prepare synthetic model request**. Replace only the `REPLACE_WITH_AUTHORISED_CLAUDE_MODEL_ID` placeholder with the ID of an active model approved for your account. Choose a cost-effective model suitable for the task; [model discovery](https://platform.claude.com/docs/en/api/models/list) is authoritative. Do not change the ticket fixture, safety gates or output schema.
5. On **Claude Messages API (configure credential)**, select the saved credential. The fixed endpoint is Anthropic's Messages API, and the request is capped at 450 output tokens. Inspect the headers and body; only the fictional billing ticket and fictional policy evidence are included. The configured API version is documented by [Anthropic API versioning](https://platform.claude.com/docs/en/api/versioning).
6. Run it manually **once** after deciding to incur any API charges. The final **Validate and hold for specialist** node either accepts a candidate for human review or uses the original deterministic template if the model output is invalid. If the HTTP request fails, stop and inspect the error privately rather than retrying automatically. No customer-facing send node is present.
7. Make sure `customerDelivery` is false and the draft does not contain reviewer instructions. Read the candidate against the cited fictional policy. A structural validation pass is not proof of factual accuracy.

## 4. Capture evidence and prepare a recruiter walkthrough

Keep the recording under 90 seconds; show the actual version/runtime:

- 0 to 15 sec: name the business problem: consistent triage and faster support preparation while keeping specialist judgement.
- 15 to 40 sec: run the no-credentials n8n workflow; show 12 fictional inputs, the three review routes and the acceptance report.
- 40 to 65 sec: if the optional Claude run succeeded, show the model candidate, source reference, reviewer gate and zero delivery. If it did not, say it is configured but unverified; do not imply a live model response.
- 65 to 90 sec: explain the pilot measures (preparation time, review quality, exception rate and adoption) and the evidence needed before any scaled rollout.

Record the date, n8n version, the workflow file/commit, the acceptance counts, observed outcome, and whether the model run really happened. Keep an unredacted execution log privately. Only publish a scrubbed result or video showing fictional data. Hide API keys, access tokens, account email, instance hostnames that are not public, billing data and any personal information. Do not claim real business cost savings from these tests.

## Local development checks already available

```sh
node build.js
node test.js
node test-ui.js
node acceptance-test.js
```

These checks execute and validate fixture logic and the exported Code nodes in a local test shim. **They do not execute the n8n runtime or call Claude.** The genuine runtime and live provider tests remain pending until you perform the steps above.

For the other live pilot, see the [Knowledge Assistant setup and evidence runner](https://github.com/liamwjeyre/enterprise-ai-knowledge-assistant/blob/main/LIVE_PILOT.md).
