
# Age Security Systems - Project Instructions

## 1. Project Overview

This is a business website for Age Security Systems.

The business deals with:
- CCTV Cameras
- DVR and NVR systems
- PoE switches and networking equipment
- Security locks and accessories
- CCTV installation and repair
- Annual Maintenance Contracts (AMC)

The website will eventually support online purchases,
customer accounts, dealer accounts, invoices and orders.

## 2. General Coding Rules

- Write clean, readable, maintainable code.
- Prefer simple solutions over unnecessary abstractions.
- Avoid over engineering.
- Use TypeScript wherever applicable.
- Follow existing project architecture and naming conventions.
- Reuse existing utilities and components.
- Do not duplicate existing functionality.
- Never introduce unnecessary dependencies.
- Do not silently change existing business logic.

## 3. Before Making Changes

- Inspect the relevant files before modifying them.
- Understand how existing modules communicate.
- Check existing types, interfaces and validation schemas.
- Identify all files affected by the requested change.
- Do not assume that a function or module does not exist
  without checking the codebase.

## 4. Database Rules

- PostgreSQL is the primary database.
- Prisma ORM is used for database access.
- Keep database relationships consistent.
- Use proper foreign keys and constraints.
- Avoid unnecessary database queries.
- Never modify the schema without understanding
  its impact on existing data.
- Create migrations for schema changes.

## 5. Backend Rules

- Backend uses Node.js, Express and TypeScript.
- Keep routes, controllers, services and validation
  responsibilities separate.
- Validate all incoming user input.
- Handle errors consistently.
- Never expose passwords, tokens or sensitive data.
- Keep authentication and authorization separate.

## 6. Frontend Rules

- Frontend uses React, TypeScript and Vite.
- Use Tailwind CSS for styling.
- Create reusable components when appropriate.
- Keep components focused on a single responsibility.
- Avoid unnecessary state and effects.
- Ensure responsive layouts.
- Maintain consistent design and accessibility.

## 7. Security Rules

- Never hardcode secrets or credentials.
- Use environment variables for sensitive configuration.
- Validate and sanitize untrusted input.
- Enforce authorization on the backend.
- Never trust frontend-only permission checks.

## 8. Before Completing Any Task

- Check TypeScript errors.
- Run relevant linting and build commands.
- Verify imports and exports.
- Check for broken existing functionality.
- Explain what files were changed and why.
- Mention any remaining issues or assumptions.

## 9. Important Agent Instructions

- Do not rewrite entire files unnecessarily.
- Do not change unrelated functionality.
- Do not invent APIs, database fields or functions.
- Ask for clarification if a requirement is ambiguous.
- If an architectural change is necessary,
  explain the reason before implementing it.
- Prefer incremental, verifiable changes.



## 10. Before writing code:

Read backend/AGENTS.md.  for backend code 

Read backend/AGENTS.md.  for frontend code

Inspect the existing Prisma schema and current Customer module.

Inspect the existing Auth and User modules.

Verify the actual Dealer model fields, relations, and enums.
