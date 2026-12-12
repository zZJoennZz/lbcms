# LBCMS

LBCMS is an AI-assisted CRM and advisor workspace built with Laravel, React, and PostgreSQL. It helps advisors manage client relationships, enrich client profiles, and identify relevant products and services from a structured catalog.

## Core features

- Client management with searchable, paginated records and pipeline stages.
- AI-assisted client profile analysis using OpenRouter.
- Human-reviewed client profile insights, saved separately from original notes.
- Service and product catalog with categories, semantic keywords, and trigger conditions.
- AI-generated service recommendations with relevance scores and explanations grounded in client information and catalog entries.
- Service and product catalog management with create, edit, deactivate, and delete controls.
- Manual or AI-assisted assignment of catalog items to client profiles, with assignment history.

## Technology

- Backend: Laravel 12, PHP 8.2+
- Frontend: React 19, Vite, React Query
- Database: PostgreSQL (SQLite can be used for local testing)
- AI provider: OpenRouter
- Vector search: planned PGVector integration; current recommendation generation uses the structured catalog and an LLM ranking step.

## Setup

1. Install dependencies:

   ```bash
   composer install
   npm install
   ```

2. Create the environment file and application key:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. Configure your database in `.env`, then configure OpenRouter:

   ```dotenv
   OPENROUTER_API_KEY=your-api-key
   OPENROUTER_MODEL=openai/gpt-4o-mini
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   ```

4. Run migrations and seed the sample catalog:

   ```bash
   php artisan migrate --seed
   ```

5. Start the application:

   ```bash
   composer run dev
   ```

## Service catalog data model

- `ServiceCategory`: catalog grouping with a name, slug, description, and active flag.
- `Service`: unified catalog entry for either a `service` or `product`, with category, description, semantic keywords, trigger conditions, and active flag.
- `ServiceRecommendation`: client-specific generated suggestion with generation ID, relevance score, explanation, matched triggers, and review status.

The initial catalog seeder includes illustrative entries for Fleet Insurance, Working Capital Loan, and Fuel Hedging. Replace or extend these entries with the organization's actual offerings and approved eligibility rules before using recommendations operationally.

## Service recommendation API

- `GET /api/services`: list catalog items, with optional `search`, `type`, `category_id`, and `active_only` filters.
- `GET /api/service-categories`: list active catalog categories.
- `POST /api/services`: create a service or product.
- `PUT /api/services/{service}`: update a catalog item.
- `DELETE /api/services/{service}`: delete an item when it has no client assignment history; otherwise deactivate it.
- `GET /api/clients/{client}/service-recommendations`: list saved recommendations for a client.
- `POST /api/clients/{client}/service-recommendations/generate`: generate and persist up to three recommendations for a client.
- `GET /api/clients/{client}/service-assignments`: list active client assignments.
- `POST /api/clients/{client}/service-assignments`: manually assign an active service or product.
- `POST /api/clients/{client}/service-recommendations/{recommendation}/accept`: accept an AI suggestion and create a client assignment.
- `DELETE /api/clients/{client}/service-assignments/{assignment}`: cancel an assignment while preserving its history.

The client detail page supports AI suggestions and manual catalog selection. Accepting an AI suggestion creates a client assignment with its source and recommendation reference; manual assignments are recorded separately. Removing an assignment cancels it rather than deleting its history. Catalog items with assignment history cannot be hard-deleted and should be deactivated instead.

The generator uses the client's original notes and approved profile insights when available. It only accepts service IDs from the active catalog, checks returned trigger conditions against the catalog, and does not create new catalog entries. Relevance scores are model-generated ranking signals, not measured probabilities or guarantees of eligibility.

## Existing client profile API

- `GET|POST /api/clients`
- `GET|PUT|DELETE /api/clients/{client}`
- `POST /api/clients/analyze-profile`
- `PUT /api/clients/{client}/profile-insight`

## Verification

Run the test suite and frontend production build:

```bash
php artisan test --compact
vendor/bin/pint --dirty
npm run build
```

## Project status

The service catalog CRUD interface, client assignment workflows, and recommendation API are implemented on the feature branch. PGVector embeddings and true vector similarity search are not yet enabled in this branch.
