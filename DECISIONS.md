# Decisions

Why this project is built the way it is, in the owner's own words. Each
`<!-- OWNER: ... -->` block is for you to replace with your answer.


## Money type

Chosen: PostgreSQL DECIMAL(18,2); GraphQL String.

<!-- OWNER: which type you store and return amounts as, and why; what the
README output would look like with the other option -->


## Primary keys and seed data

Chosen: PostgreSQL SERIAL-compatible integer IDs (Prisma autoincrement).

<!-- OWNER: what happens on the first insert after the seed, and how you
handled it -->


## Balance and available

Chosen: COMPLETED transactions affect balance; HELD outgoing transactions reduce available balance.

<!-- OWNER: which transactions count towards balance and towards available
(statuses, holds, parent_id), with an example from the data -->


## Monthly stats

Chosen: UTC calendar months; completed external transactions only, grouped by currency.

<!-- OWNER: how months are cut (time zone), what counts as income and
expense (own-account transfers, refunds, chargebacks), and what you do about
accounts in different currencies -->


## Mutations and concurrency

Chosen: PostgreSQL transactions with SELECT FOR UPDATE row locks.

<!-- OWNER: what stops two concurrent withdrawals or transfers from
overdrawing an account when the app runs in two replicas -->


## Nested data in GraphQL

Chosen: One Prisma user lookup with included account relations; monthly statistics calculated in memory.

<!-- OWNER: how user -> accounts -> transactions / monthlyStats are loaded,
and what queries hit the database for the README query (without
transactions) -->


## Database initialization

Chosen: A dedicated one-shot Docker Compose migrate service runs Prisma migrations after PostgreSQL becomes healthy and before either application replica starts. Application startup depends on successful migration completion.

<!-- OWNER: how and where migrations run, what happens when two replicas
start at the same time, and how you would make them run exactly once -->


## Dockerfile

Chosen: Multi-stage Docker build using Node.js 22 Alpine. The builder installs dependencies, generates Prisma Client and compiles the application. The runner contains the compiled application, dependencies, Prisma schema and configuration. Development dependencies are currently included in the runner image; image size and startup time have not been measured.

<!-- OWNER: what ends up in the final image and why; its size and start
time -->


## Template conventions

Chosen: Kept NestJS modules, services, resolvers, GraphQL Code First and Prisma relation loading. Used a single application instead of the suggested microservices and CQRS architecture. Replaced floating-point money and in-memory locking recommendations with DECIMAL(18,2) and PostgreSQL row locks. Prisma Client is generated during Docker build and remains ignored by Git.

<!-- OWNER: which conventions from .claude/skills you kept, changed or
removed, and why -->


## What I delegated

Chosen: The owner managed the repository and committed changes through GitHub. ChatGPT assisted with implementation guidance, code review, architecture decisions and verification of repository files. Runtime behavior still needs to be verified locally with Docker Compose.

<!-- OWNER: what you wrote or decided yourself, what you delegated to a
tool, and how you checked the result -->
