# TalentDash – Salary Intelligence Platform

TalentDash is a modern salary intelligence platform inspired by Levels.fyi and AmbitionBox. It helps users explore compensation data across companies, roles, experience levels, and locations through company intelligence pages, salary benchmarking, workplace rankings, and offer comparison tools.

## Live Demo

**Live Application:** https://talentdash-mvp.vercel.app

**GitHub Repository:** https://github.com/AdityaPandji/talentdash-mvp

---

## Overview

TalentDash transforms salary data into actionable insights through:

* Company compensation intelligence
* Salary benchmarking
* Offer comparison
* Workplace rankings
* Role-based compensation analysis
* Market compensation trends

The platform focuses on delivering a clean, fast, and professional user experience while maintaining strong SEO, performance, and scalability.

---

## Features

### Homepage Dashboard

* Salary intelligence overview
* Platform statistics
* Top-paying companies
* Popular engineering roles
* Popular compensation comparisons
* Quick navigation to all major modules

### Company Intelligence

* Company directory
* Search and filtering
* Median compensation analysis
* Compensation ranges
* Salary record coverage
* Top roles by compensation
* Level distribution breakdown
* Individual company profile pages

### Salary Intelligence

* Salary database browsing
* Company filtering
* Role filtering
* Level filtering
* Location filtering
* Currency support
* Pagination
* Compensation benchmarking

### Offer Comparison

Compare two salary records side-by-side:

* Base salary comparison
* Bonus comparison
* Equity comparison
* Total compensation comparison
* Experience comparison
* Compensation delta visualization
* Winner identification

### Workplace Index

Companies ranked using:

* Compensation strength
* Workplace score
* Growth score
* Overall ranking score

Provides a quick snapshot of the strongest employers in the dataset.

---

## Tech Stack

### Frontend

* Next.js 15 (App Router)
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js Route Handlers
* Prisma ORM

### Database

* PostgreSQL
* Neon Compatible

### Deployment

* Vercel

### Development Tools

* ESLint
* Prettier

---

## Architecture Highlights

### Server Components First

TalentDash uses React Server Components by default to minimize client-side JavaScript and improve performance.

### SEO Optimized

Implemented:

* Metadata API
* Canonical URLs
* OpenGraph metadata
* Structured Data (JSON-LD)
* Semantic heading hierarchy

### URL-Driven State

Filtering, sorting, searching, and pagination are managed through URL parameters for:

* Better shareability
* Better SEO
* Improved navigation
* Minimal client-side state

### Compensation Normalization

All compensation analysis is normalized into INR for:

* Accurate comparisons
* Consistent rankings
* Reliable company benchmarking

---

## Project Structure

```text
app/
├── companies/
├── salaries/
├── compare/
├── workplace-index/
├── api/

components/
├── features/
├── ui/

lib/
├── prisma.ts
├── salary-query.ts
├── insights.ts

prisma/
├── schema.prisma
├── migrations/
├── seed.ts
```

---

## API Endpoints

### Salaries

```http
GET /api/salaries
```

Supports:

* Pagination
* Company filters
* Role filters
* Location filters
* Level filters
* Sorting

---

### Company Intelligence

```http
GET /api/companies/[slug]
```

Returns:

* Company details
* Salary records
* Compensation insights
* Level distributions

---

### Salary Comparison

```http
GET /api/compare
```

Returns:

* Salary comparison data
* Compensation deltas
* Normalized compensation analysis

---

### Salary Ingestion

```http
POST /api/ingest-salary
```

Features:

* Validation
* Duplicate prevention
* Server-side compensation calculation
* Company normalization

---

## Local Development Setup

### Clone Repository

```bash
git clone https://github.com/AdityaPandji/talentdash-mvp.git
cd talentdash-mvp
```

### Install Dependencies

```bash
npm install
```

### Create Environment Variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### Run Database Migration

```bash
npx prisma migrate dev
```

### Seed Sample Data

```bash
npm run prisma:seed
```

### Start Development Server

```bash
npm run dev
```

Application:

```text
http://localhost:3000
```

---

## Environment Variables

| Variable             | Description                           |
| -------------------- | ------------------------------------- |
| DATABASE_URL         | PostgreSQL database connection string |
| NEXT_PUBLIC_SITE_URL | Public application URL                |

---

## Performance

Lighthouse Results:

| Category       | Score |
| -------------- | ----- |
| Performance    | 98    |
| Accessibility  | 95    |
| Best Practices | 100   |
| SEO            | 100   |

---

## Key Engineering Decisions

### Why Server Components?

* Faster page loads
* Reduced bundle size
* Better SEO
* Lower client-side complexity

### Why Prisma?

* Type-safe database access
* Schema-driven development
* Strong PostgreSQL support

### Why PostgreSQL?

* Reliable relational modeling
* Strong aggregation support
* Scalable production deployment

---

## Future Enhancements

Potential future improvements:

* User authentication
* Salary submissions
* Personalized dashboards
* Salary trend analytics
* Advanced charts
* Company reviews
* Interview experiences
* AI-powered compensation insights

---

## Author

**Aditya Pandji**

* Full Stack Developer
* Android & Web Development

---

## License

This project was developed as part of a software engineering assessment and educational portfolio project.
