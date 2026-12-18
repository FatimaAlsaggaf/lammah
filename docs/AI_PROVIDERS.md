# AI provider portability and operational readiness

The default provider is Gemini. The same tool execution loop and business rules can use a server-configured OpenAI-compatible Chat Completions endpoint supporting function tools. No additional SDK is necessary.

## Configuration

Gemini (default):
```dotenv
AI_PROVIDER=gemini
GEMINI_API_KEY=<server-secret>
GEMINI_MODEL=gemini-3.1-flash-lite
```

Example local Llama deployment (requires separately running Ollama and pulling a tool-capable model):
```dotenv
AI_PROVIDER=openai-compatible
AI_BASE_URL=http://localhost:11434/v1
AI_MODEL=llama3.1:8b
```

An additional candidate for local inference is `qwen3:4b` or `qwen3:8b` through a compatible Ollama endpoint, using the same configuration with `AI_MODEL` changed. Smaller quantized models can reduce memory requirements; select the model after measuring Arabic quality, tool-call reliability, latency and total hardware cost. Local inference avoids external per-token API charges but still requires compute. These are evaluation candidates, not measured benchmark results.

For remote inference use an approved HTTPS endpoint and server-only AI_API_KEY if required. No fallback between external providers is automatic. Test the exact deployed model for Arabic quality, reliable tool selection, argument schemas, sequential tool calls and structured JSON. Automated adapter tests cover the protocol with simulated responses. Deployment acceptance includes live evaluation of the selected model.

## Resource controls and capacity

The current API bounds request size, history length, tool iterations and generated output for chat, and can answer selected requests without inference. Compatible requests have a 30-second per-call timeout. Event content generation uses a small per-instance cache and rate guard; these are not shared quotas. The prototype transfers browser-controlled data; do not use real records.

Run npm run test:provider and npm run test:concurrency. The latter exercises 50 simultaneous in-process synthetic direct-answer requests without network or paid inference. It verifies basic correctness only, not external throughput, latency SLA, GPU sizing or scalability.

Production gates: authenticated per-user and tenant quotas, shared cache/queue, server-owned state and least-privilege tool access, provider-specific timeouts/retries and circuit breaking, telemetry and cost budgets, load tests with approved realistic data volumes, model quality evaluation and disaster recovery. Use measured traffic and hardware costs to compare hosted inference versus self-hosting; self-hosted models still require compute and maintenance.
