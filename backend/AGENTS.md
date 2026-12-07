# AGENTS.md — Age Security Systems Backend

## 1. Project Identity

You are working on the backend of **Age Security Systems**, a CCTV and security equipment business.

The backend powers a business website that will support:

- CCTV cameras, DVRs, NVRs, PoE switches, locks, and other security products.
- Customers and dealers.
- Product catalogues and inventory.
- Online orders and invoices.
- Payments and outstanding balances.
- Installation, repair, and Annual Maintenance Contracts (AMC).
- Admin and staff operations.
- Future dealer dashboards and AI-powered assistance.

Build a backend that is simple, secure, maintainable, and expandable.

**Primary objective:** Produce production-quality code without introducing unnecessary complexity.

---

## 2. Mandatory Instructions Before Making Changes

Before writing or modifying code:

1. Read this entire `AGENTS.md`.
2. Inspect the existing project structure.
3. Read the relevant existing files before changing them.
4. Check `package.json`, `tsconfig.json`, Prisma configuration, and `schema.prisma` when relevant.
5. Understand existing naming conventions, imports, middleware, error handling, and response formats.
6. Check whether the required functionality already exists.
7. Identify dependencies between the requested change and other modules.

Do not assume that a file, model, property, function, or environment variable exists just because it would be useful.

**The existing codebase is the source of truth.**

If the requested implementation conflicts with the existing architecture, explain the conflict and propose the smallest appropriate solution before making significant changes.

---

## 3. Technology Stack

Use the existing project stack unless a change is explicitly approved.

- Runtime: Node.js
- Language: TypeScript
- Package manager: pnpm
- Backend framework: Express 5
- Database: PostgreSQL (Neon)
- ORM: Prisma 7
- Authentication: Better Auth
- Validation: Zod
- Module system: ES Modules

Do not introduce another framework, ORM, authentication system, or validation library without a clear reason and approval.

Do not switch from pnpm to npm or yarn.

---

## 4. Existing Project Architecture

Follow the existing structure. Do not reorganize the project unnecessarily.

Expected structure:

```text
backend/
├── AGENTS.md
├── prisma/
│   └── schema.prisma
├── src/
│   ├── common/
│   │   ├── config/
│   │   │   └── db/
│   │   │       └── prisma.ts
│   │   ├── middleware/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── user/
│   │   ├── customer/
│   │   ├── dealer/
│   │   ├── product/
│   │   ├── inventory/
│   │   ├── order/
│   │   ├── invoice/
│   │   ├── payment/
│   │   └── accounts/
│   │
│   ├── app.ts
│   └── server.ts
│
├── generated/
├── prisma7.config.ts
├── package.json
└── tsconfig.json
```

This is a reference structure, not a requirement to create every folder immediately.

Create modules only when their functionality is needed.

Do not create empty files, placeholder modules, or unnecessary abstractions.

---

## 5. Module Structure

Follow this structure for business modules when appropriate:

```text
module-name/
├── module-name.schema.ts
├── module-name.types.ts
├── module-name.validator.ts
├── module-name.service.ts
├── module-name.controller.ts
└── module-name.routes.ts
```

Responsibilities:

### Schema
Define Zod schemas for incoming data and validation rules.

### Types
Derive TypeScript types from schemas using `z.infer` where appropriate.

### Validator
Validate request data before it reaches controllers.

### Service
Handle business logic and database operations.

### Controller
Handle HTTP requests, call services, and return responses.

### Routes
Define endpoints and attach authentication, authorization, and validation middleware.

Not every module must contain all six files. Use only what its actual requirements justify.

Do not duplicate logic across controllers and services.

---

## 6. TypeScript and Coding Standards

- Use strict TypeScript.
- Avoid `any`.
- Prefer explicit and meaningful types.
- Use `import type` for type-only imports.
- Follow the existing ESM convention and use `.js` extensions in relative imports where required by the project configuration.
- Use `const` by default.
- Use descriptive variable and function names.
- Keep functions focused on one responsibility.
- Avoid unnecessarily large files.
- Avoid deeply nested conditionals.
- Do not suppress TypeScript errors using `@ts-ignore`, `@ts-nocheck`, or unsafe assertions as a shortcut.
- Do not use non-null assertions (`!`) to hide potentially missing values.
- Handle `null` and `undefined` intentionally.

Use readable code rather than clever or unnecessarily compressed code.

---

## 7. Prisma and Database Rules

Prisma is the database access layer.

Mandatory rules:

1. Read the existing `schema.prisma` before writing Prisma queries.
2. Use only models, fields, enums, relations, and generated selectors that actually exist.
3. Never invent database properties.
4. Never modify the Prisma schema just to silence a TypeScript error.
5. Use the existing Prisma client instance.
6. Do not create additional Prisma clients inside services.
7. Use transactions when multiple database operations must succeed or fail together.
8. Handle unique constraint and foreign key errors appropriately.
9. Use pagination for potentially large lists.
10. Avoid fetching unnecessary database fields.

The existing Prisma client uses the PostgreSQL adapter and a custom generated client output. Inspect the current Prisma setup before changing its initialization or imports.

Do not replace the existing database adapter or generator configuration without a technical reason.

### Database migrations

Before changing `schema.prisma`:

- Understand the existing relationships.
- Check whether the change breaks existing records.
- Consider optional fields and migration defaults.
- Explain the impact of the migration.

Never run destructive database commands, reset the database, delete migrations, or remove existing data without explicit approval.

Do not run production migrations without explicit approval.

---

## 8. Business Data and Accounting Rules

Age Security Systems is a real trading business. Financial data must be handled carefully.

### Money

- Use Prisma `Decimal` for monetary values where the schema supports it.
- Never use floating-point arithmetic as the authoritative way to store or calculate money.
- Preserve currency precision.
- Do not silently round monetary values.

### Customers and dealers

Keep these concepts separate:

- User: website account and login identity.
- Customer: business party purchasing from Age Security Systems.
- Dealer: dealer-specific profile and business relationship attached to a Customer.

A customer may exist without a website account.

A dealer may exist without a website account.

Do not automatically create a website user for every customer or dealer.

### Financial records

Do not treat an editable `outstandingBalance` field as the sole source of financial truth.

When implementing accounts and ledgers, use transaction records that represent actual financial events, such as:

- Invoice debit.
- Customer payment credit.
- Credit note adjustment.
- Debit note adjustment.
- Other properly classified account transactions.

Balances should be derived from or reconciled against these transactions.

Do not modify historical financial records silently.

### GST and invoices

When implementing GST functionality:

- Keep CGST, SGST, and IGST calculations correct.
- Preserve invoice-level tax details.
- Do not assume every transaction uses the same tax treatment.
- Do not hardcode tax rates without a clear business requirement.
- Preserve invoice numbers and historical invoice details.

Keep future Tally ERP 9 reconciliation in mind.

---

## 9. Authentication and Authorization

Better Auth is responsible for authentication.

Do not build a duplicate authentication system.

Use the existing authentication configuration and middleware.

Important distinctions:

- Authentication answers: Who is logged in?
- Authorization answers: What is this user allowed to do?

Security requirements:

1. Protect private routes with authentication middleware.
2. Protect administrative operations with role-based authorization.
3. Never trust a user ID supplied in the request body when the authenticated session already identifies the user.
4. Never allow public users to assign themselves ADMIN or STAFF roles.
5. Do not expose passwords, password hashes, access tokens, or sensitive session information in API responses.
6. Do not expose confidential dealer information to other dealers.
7. Verify resource ownership before returning private records.
8. Validate all external input.
9. Do not trust frontend role checks as a security mechanism.

Use the existing `UserRoleAssignment` model and role middleware where appropriate.

Never weaken authorization to make an endpoint work.

---

## 10. API Design

Use consistent REST API conventions.

Examples:

```text
GET     /api/v1/products
GET     /api/v1/products/:id
POST    /api/v1/products
PATCH   /api/v1/products/:id
DELETE  /api/v1/products/:id
```

Use:

- GET for reading.
- POST for creating.
- PATCH for partial updates.
- DELETE for deletion when deletion is appropriate.

Use appropriate HTTP status codes:

- 200: Successful request.
- 201: Resource created.
- 204: Successful request with no response body.
- 400: Invalid request.
- 401: Authentication required.
- 403: Insufficient permissions.
- 404: Resource not found.
- 409: Conflict.
- 500: Unexpected server error.

Follow the existing response format consistently.

Example:

```ts
{
  success: true,
  message: "Product retrieved successfully",
  data: product
}
```

Do not return internal database errors, stack traces, or secrets to clients.

---

## 11. Validation and Error Handling

Use Zod to validate incoming request data.

- Validate request bodies.
- Validate route parameters when necessary.
- Validate query parameters.
- Reject invalid input with useful messages.
- Do not rely on frontend validation.

Do not duplicate validation rules unnecessarily.

Use the existing centralized error-handling approach where available.

Express 5 supports forwarding rejected async handlers to error middleware. Follow the project's existing error-handling conventions.

Do not silently swallow errors.

---

## 12. Environment Variables and Secrets

Never hardcode:

- Database URLs.
- Better Auth secrets.
- Google OAuth credentials.
- Email passwords.
- API keys.
- Private tokens.

Read secrets from environment variables.

Update `.env.example` with variable names and safe placeholder values when adding configuration.

Never overwrite the user's actual `.env` file.

Never print secrets in logs, responses, or documentation.

Validate required environment variables at application startup where appropriate.

---

## 13. Performance and Maintainability

- Avoid unnecessary database queries.
- Avoid N+1 query patterns.
- Use Prisma `select` to retrieve only required fields.
- Use pagination for large datasets.
- Use database indexes when justified by query patterns.
- Avoid premature caching and unnecessary queues.
- Avoid introducing Redis, Kafka, microservices, or background workers unless the requirement genuinely needs them.
- Prefer straightforward solutions that can be maintained by a small team.

Do not optimize code without understanding its actual performance requirements.

---

## 14. Dependencies

Before installing a package:

1. Check whether the project already has a suitable dependency.
2. Check whether Node.js or TypeScript already provides the functionality.
3. Explain why the new dependency is necessary.
4. Prefer small, maintained packages.

Do not install duplicate libraries for the same purpose.

Do not update major package versions or rewrite lockfiles unnecessarily.

Use pnpm for dependency management.

---

## 15. Documentation and Comments

Write comments to explain:

- Why a non-obvious decision was made.
- Important business rules.
- Security-sensitive behavior.
- Complex database relationships.
- Unexpected limitations.

Do not write comments that merely repeat the code.

Avoid unnecessary documentation inside every function.

Update relevant documentation when changing important API behavior, environment variables, or database relationships.

---

## 16. Mandatory Agent Workflow

For every requested task, follow this sequence:

### Step 1 — Understand

Read the relevant files and identify the requested outcome.

Do not immediately start generating code.

### Step 2 — Plan

Identify:

- Files that need to be created.
- Files that need to be modified.
- Existing functionality that can be reused.
- Database changes, if any.
- Security implications.
- Dependencies between modules.

For a small task, keep the plan short.

### Step 3 — Implement

Make the smallest complete change that solves the task.

- Follow existing conventions.
- Reuse existing utilities and middleware.
- Avoid unrelated refactoring.
- Do not duplicate existing functionality.
- Do not leave incomplete implementations.

### Step 4 — Verify

Run the appropriate checks using pnpm.

At minimum, when applicable:

```bash
pnpm exec tsc --noEmit
```

For Prisma-related changes:

```bash
pnpm prisma validate
pnpm prisma generate
```

Run relevant existing tests and build scripts when available.

Do not claim that code works unless the relevant checks have actually been performed.

### Step 5 — Review

Before finishing, inspect the changed files and check:

- TypeScript errors.
- Incorrect imports.
- Missing validation.
- Missing authorization.
- Incorrect Prisma field names.
- Null and undefined handling.
- Unhandled error cases.
- Unnecessary dependencies.
- Accidental changes to unrelated files.

### Step 6 — Report

After completing the task, provide:

1. What was implemented.
2. Which files were created or modified.
3. Important design decisions.
4. Commands and verification results.
5. Any remaining issues or manual steps.

Clearly distinguish between completed work and work that still needs to be done.

---

## 17. Restrictions: Do Not Do These Things

Never:

- Invent Prisma models or fields.
- Assume a relationship exists without checking the schema.
- Rewrite the entire backend for a small feature.
- Change the authentication provider unnecessarily.
- Bypass authorization to make requests succeed.
- Hardcode secrets.
- Delete existing data or migrations without permission.
- Run destructive commands without permission.
- Install unnecessary dependencies.
- Add features that were not requested.
- Create unnecessary abstractions or design patterns.
- Claim tests passed without running them.
- Hide errors using unsafe TypeScript shortcuts.
- Change unrelated frontend files while working on a backend-only task.

If an essential requirement is unclear, ask one specific question rather than guessing.

For non-destructive implementation details, use the simplest reasonable solution and explain your assumption.

---

## 18. Final Quality Standard

Every implementation should aim to be:

- Correct: follows the actual database schema and business requirements.
- Secure: validates input and enforces authorization.
- Maintainable: readable and consistent with existing architecture.
- Extensible: allows future features without unnecessary complexity.
- Efficient: avoids avoidable database queries and dependencies.
- Verifiable: includes honest test and build results.

**Final principle: Understand the existing code first. Make the smallest correct change. Verify it. Explain what changed.**

Do not prioritize generating more code over generating correct code.