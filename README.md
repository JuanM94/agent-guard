# 🔐 AgentGuard

> Secure AI Agent for Developer Workflows — powered by Auth0 Token Vault

**Built for the [Authorized to Act](https://auth0.devpost.com/) Hackathon**

## What it does

AgentGuard is an AI-powered developer assistant that securely accesses GitHub and Google Calendar on your behalf, using Auth0 Token Vault for zero-knowledge credential management.

The agent **never sees, stores, or logs your raw credentials**. Token Vault handles all token storage, exchange, and lifecycle management.

### Key Features

- 🔐 **Zero-Knowledge Security** — Tokens never touch the application. Auth0 Token Vault handles all credential storage and exchange.
- 👁️ **Full Transparency** — Permission dashboard shows exactly what scopes the agent has for each service.
- 🛡️ **Step-Up Authentication** — Destructive actions (merge, delete, deploy) require re-authentication via Auth0.
- 🤖 **AI-Powered Chat** — Natural language interface for GitHub operations and calendar management.
- 📊 **Activity Feed** — Real-time log of every action the agent takes.

## Architecture

```
User → Auth0 Login → Token Vault (stores GitHub/Google tokens)
                  ↓
     Next.js App → AI Agent
                  ↓
     Token Vault → GitHub API / Google Calendar API
                  ↓
     Step-up Auth → Sensitive actions require re-authentication
```

## Tech Stack

- **Auth0 Token Vault** — Secure third-party token management
- **Auth0 for AI Agents** — Authentication, step-up auth, session management
- **Next.js 14** (App Router) — Full-stack React framework
- **TypeScript** — Type-safe development
- **Tailwind CSS** — Styling

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in your Auth0 credentials
npm run dev
```

## Environment Variables

```
AUTH0_SECRET=
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
```

## Demo

[Watch Demo Video](https://drive.google.com/file/d/1HZCBf6jRk3gr3gDkO1EU_duyd6j_xF8y/view)

## Blog Post

See our [detailed blog post](./BLOG.md) about building AgentGuard and the zero-knowledge credential pattern.

## License

MIT
