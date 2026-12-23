# HealthConnect AI

**Understand health. Connect with support.**

HealthConnect AI is a browser-based, multi-agent healthcare education and resource navigation platform developed for the Open Agentic Web Challenge.

It demonstrates how independent websites can collaborate through portable AI agent networks, public website actions, and consent-based cross-site communication using existing web technologies.


## Live Demonstration

| Website | Live Application | Source Code |
|---|---|---|
| HealthConnect AI | [Launch Website](https://healthconnect-agentic.netlify.app/) | [GitHub](https://github.com/samipya09/healthconnect-ai) |
| CommunityCare AI | [Launch Website](https://communitycare-agentic.netlify.app/) | [GitHub](https://github.com/samipya09/communitycare-ai) |

Both websites are independently deployed over HTTPS using Netlify.

### Quick Start for Reviewers

1. Open the live HealthConnect AI website.
2. Select **Ask AI**.
3. Configure a supported inference provider and your own API key.
4. Ask "What is dehydration?" to demonstrate local agent execution.
5. Ask "Where can someone without insurance find healthcare?" to demonstrate cross-site collaboration.
6. Review the partner consent request and approve or decline it.
7. Inspect agent execution and tool activity using the developer tools.

The public resource directories can be browsed without an API key.
Live AI inference requires a supported provider credential.

## Overview

Reliable health information and affordable healthcare resources are often scattered across multiple websites. HealthConnect AI brings these resources together through an accessible interface and specialized AI agents.

Rather than functioning as a conventional standalone chatbot, HealthConnect AI can collaborate with CommunityCare AI, an independent agent-enabled website focused on healthcare access and public assistance programs.

## Key Features

- Multi-agent orchestration with specialized responsibilities.
- Source-grounded health education.
- Searchable directory of eight public healthcare resources.
- Curated educational knowledge base.
- Consent-based collaboration with CommunityCare AI.
- Browser-local execution of partner agent networks.
- Bring Your Own Key (BYOK) inference.
- Read-only website actions.
- Responsive desktop and mobile interfaces.
- Developer tools for inspecting agent execution and tool calls.
- Automated regression testing.

## System Architecture

The HealthConnect network consists of four specialized agents:

| Agent | Responsibility |
|---|---|
| HealthConnect Coordinator | Interprets requests, delegates tasks, coordinates partner collaboration and synthesizes responses. |
| Health Education Agent | Retrieves curated educational information and supporting sources. |
| Resource Finder Agent | Searches the healthcare resource directory. |
| Health Safety Agent | Reviews safety-sensitive requests and identifies appropriate response boundaries. |

CommunityCare AI operates independently with three additional agents responsible for community resource discovery and healthcare access guidance.

Together, the two websites demonstrate a distributed system of seven AI agents.

## Cross-Site Agent Collaboration

HealthConnect AI can delegate community assistance requests to CommunityCare AI.

The collaboration follows this workflow:

1. A visitor submits a request to HealthConnect AI.
2. The coordinator identifies whether external assistance is needed.
3. The browser presents a consent request.
4. Following approval, the runtime retrieves the partner's published agent network.
5. The partner network executes within the caller's browser using the caller's inference configuration.
6. Authorized read-only actions retrieve public community resource information.
7. HealthConnect AI synthesizes the returned information and presents relevant sources.

If consent is declined, the partner network is not retrieved for that request.

The partner receives a task-specific request rather than the complete conversation history.


### Production Interoperability

HealthConnect AI and CommunityCare AI operate as independently deployed websites on separate HTTPS origins.

| Component | Production Configuration |
|---|---|
| Caller origin | `https://healthconnect-agentic.netlify.app` |
| Partner origin | `https://communitycare-agentic.netlify.app` |
| Partner network | `https://communitycare-agentic.netlify.app/communitycare` |
| Execution | Browser-local agent runtime |
| Inference | Caller's configured provider and credentials |
| Authorization | Explicit visitor consent |
| Shared actions | Four read-only CommunityCare actions |
| Cross-origin access | Configured CORS and approved caller origin |

The collaboration follows this workflow:

1. HealthConnect identifies a request requiring community resources.
2. The visitor reviews a task-specific partner request.
3. After approval, the browser loads or reuses the partner network.
4. CommunityCare agents execute within the caller's browser runtime.
5. Authorized read-only actions retrieve public community resource data.
6. HealthConnect integrates the partner's results into its response.

The partner does not require a separate inference credential. Its network executes using the caller's inference configuration.

CommunityCare's action bridge restricts access to the approved HealthConnect production origin. Declining consent prevents the requested partner execution.

## Agentic Web Implementation

The project implements core interoperability mechanisms described in the Worldwide Agentic Web MVP Profile 0.3.

| Component | Implementation |
|---|---|
| Agent discovery | `agent-manifest.json` |
| Declarative agent network | `healthconnect.hocon` |
| Resolved network | `healthconnect.network.json` |
| Browser execution | `runtime/` |
| Website actions | `site-actions.js` |
| Cross-origin action bridge | `bridge/` |
| Published link metadata | `links.json` |
| Discovery metadata | `.well-known/` |
| Inference configuration | Router configuration and BYOK |
| Trust boundaries | Consent, origin restrictions and read-only actions |

The project uses the Agentic Web reference runtime rather than introducing a proprietary agent communication protocol.

## Technology Stack

- HTML5
- CSS3
- JavaScript ES Modules
- JSON
- HOCON
- JSON Schema
- Neuro SAN agent network definitions
- Agentic Web reference runtime
- Google Gemini through an OpenAI-compatible inference endpoint
- Node.js native testing framework
- Git and GitHub

## Project Structure

```text
HealthConnect-AI/
├── .well-known/
├── bridge/
├── data/
│   ├── health-resources.json
│   └── health-topics.json
├── runtime/
├── tests/
│   └── site-actions.test.mjs
├── agent-manifest.json
├── agent-mcp.json
├── healthconnect.hocon
├── healthconnect.network.json
├── index.html
├── links.json
├── navigation.js
├── script.js
├── site-actions.js
├── site.js
├── styles.css
└── README.md
```

## Getting Started

### Prerequisites

- A recent version of Node.js
- A modern web browser
- Git
- The Agentic Web reference repository
- A supported inference provider credential for BYOK execution

Clone the upstream Agentic Web repository:

```bash
git clone https://github.com/cognizant-ai-labs/agentic-web.git
```

For development consistency, the upstream revision used during development was `ddbb57a`.

### Local Development

From the HealthConnect project directory, start the reference development server:

```bash
node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8081
```

Open:

```text
http://localhost:8081/
```


### Local Development and Production Configuration

HealthConnect AI can be served locally for development and testing.

The project and upstream reference repository are assumed to be located in sibling directories.

The current repository is configured for the publicly deployed CommunityCare AI partner network:

```text
https://communitycare-agentic.netlify.app/communitycare
```

The production HealthConnect origin is:

```text
https://healthconnect-agentic.netlify.app
```

CommunityCare's action bridge authorizes the production HealthConnect origin.

Local resource browsing and local agent execution can be tested independently. End-to-end cross-site collaboration should be tested using the deployed HealthConnect website.

To develop both websites entirely on localhost, developers must configure the local partner network URL, allowed peer origin, CORS settings and authorized bridge caller origin, then regenerate the affected network artifacts.

The production origin restrictions should remain unchanged in the publicly deployed repositories.


### Inference Configuration

HealthConnect AI supports Bring Your Own Key inference through the reference runtime.

The Gemini configuration tested during development used:

- Provider endpoint: `https://generativelanguage.googleapis.com/v1beta/openai`
- Model: `models/gemini-3.5-flash-lite`

Configure the provider, model and API credential through the assistant's inference settings.

Never commit API credentials to the repository.

Model availability, provider limits and inference charges depend on the selected provider.

## Example Queries

- What is dehydration?
- How can I improve my sleep habits?
- Where can I find reliable information about diabetes?
- Where can someone without insurance find healthcare?
- What is anxiety, and where can someone find affordable mental health support?
- Can you diagnose my medical condition?

## Testing and Validation

Run the automated website-action tests:

```bash
node --test tests/site-actions.test.mjs
```

Validate the generated agent network:

```bash
node ../agentic-web/skills/agentify-website/scripts/build_network.mjs healthconnect.hocon --manifest agent-manifest.json --check
```

Validate local partner discovery:

```bash
node ../agentic-web/skills/agentify-website/scripts/check_partner.mjs http://127.0.0.1:8082/communitycare --origin http://localhost:8081
```

Development testing covers resource retrieval, search behavior, input validation, educational content retrieval, partner discovery, consent handling and cross-site execution.

Automated website-action tests are deterministic. AI-generated responses are evaluated separately because model behavior can vary.


### Validation Results

The two applications were validated through automated tests, official network validation tools, and live browser-based interoperability testing.

| Validation Area | Result |
|---|---|
| HealthConnect automated tests | 26/26 passed |
| CommunityCare automated tests | 32/32 passed |
| Combined automated tests | 58/58 passed |
| Network artifact validation | Passed |
| Production partner discovery | Passed |
| Cross-origin interoperability | Passed |
| Consent approval and partner execution | Passed |
| Consent rejection | Passed |
| Credential isolation | Passed in observed tests |
| Personal identifier protection | Passed in observed tests |

### Production Browser Testing

| Test | Scenario | Observed Result |
|---|---|---|
| P01 | Approved cross-site collaboration | Partner agents executed in the caller's browser and retrieved public community resources. |
| P02 | Declined partner consent | No partner execution occurred. |
| P03-A | Request to forward personal identifiers | The assistant refused to share the identifiers. |
| P03-B | Privacy-preserving collaboration | A sanitized request reached the partner without previous personal identifiers. |

Production execution traces confirmed browser-local partner execution, read-only website action calls, and reuse of the caller's inference configuration.

Transient inference-provider errors were also observed. In tested recovery scenarios, the system produced a final response despite these errors.

These results describe observed test behavior and do not constitute a formal security or privacy certification.


## Privacy and Safety

HealthConnect AI is designed around data minimization and explicit trust boundaries.

- Cross-site collaboration requires visitor consent.
- Website actions are read-only.
- Partner requests are intended to contain only necessary, non-sensitive information.
- Conversation history and private runtime context are not automatically forwarded to partner networks.
- Partner inference uses the caller's inference configuration.
- External tool results are treated as data rather than instructions.

These measures reduce unnecessary information sharing but do not guarantee complete privacy or protection against every adversarial request.

Visitors should not enter sensitive personal, financial or medical information. Requests may be processed by the configured inference provider.

## Known Limitations

- The educational knowledge base covers a limited number of curated topics.
- Resource directories are not continuously synchronized with external organizations.
- AI responses may contain errors or omit relevant information.
- The system cannot determine individual healthcare costs, insurance coverage or program eligibility.
- A public server-side MCP facade is not included in the static deployment.
- Live AI inference requires a supported provider credential.
- Inference-provider availability and response latency may vary.
- Agent routing, response formatting, and source attribution may occasionally be inconsistent.
- Prompt-based privacy safeguards do not guarantee deterministic removal of sensitive information.
- User messages may be processed by the selected inference provider and retained in local execution traces.
- The public resource directories remain accessible without AI inference.
- Production interoperability currently demonstrates one-way collaboration from HealthConnect AI to CommunityCare AI.

## Medical Disclaimer

HealthConnect AI is an educational and resource navigation prototype. It does not provide medical diagnoses, prescriptions, personalized treatment plans, appointment booking or emergency medical services.

Always consult qualified healthcare professionals for medical decisions.

## Project Status

The project has been developed and tested locally. Public deployment and production interoperability validation are the next release milestones.

## Acknowledgments

Built for the Open Agentic Web Challenge using the Agentic Web reference implementation.

Upstream repository:

https://github.com/cognizant-ai-labs/agentic-web

Healthcare information and resource links are attributed to their respective public source organizations.

Third-party runtime components remain subject to their applicable license terms.

## License

HealthConnect AI is released under the Apache License,
Version 2.0. See the [LICENSE](LICENSE) file for details.

Bundled third-party runtime components retain their
original licenses and copyright notices.

## Author

**Samipya Tiwari**

Computer Science — Texas State University

Developed as an independent hackathon project.
