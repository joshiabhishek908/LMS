# Learning Management System - Project Scope

**Status:** Draft for stakeholder review  
**Source:** LMSPrd.pdf, Product Requirements v1.0  
**Delivery dates:** To be determined based on team capacity

## Purpose and objectives

Deliver a responsive web platform where visitors can discover and compare courses, learners can enroll and complete courses across devices, and administrators can maintain the course catalog and enrollments. The platform must make pricing clear before purchase and provide secure access to learning content.

## Users

- **Visitor:** Browses and searches courses, compares prices, and views course details.
- **Learner:** Registers, enrolls or purchases, accesses lessons, tracks progress, and completes assessments.
- **Administrator:** Manages courses, content, pricing, users, enrollments, orders, and reports as supported by the requirements below.

## In scope

### MVP - must have

- **Accounts and access:** Registration, sign-in, sign-out, and password reset. Show safe errors for invalid credentials and reject unauthorized access to protected routes.
- **Catalog and course details:** Browse, search by title or keyword, and filter published courses by category, level, and price. Each card shows name, thumbnail, level, duration, short description, and price. Details show learning outcomes, prerequisites, syllabus, instructor information, and an enrollment action. Include loading, empty, and error states; keep names and prices consistent across cards and details.
- **Orders, payment, and enrollment:** Allow direct enrollment in free courses. For paid courses, grant access only after payment is verified; repeated callbacks must not create duplicate enrollments. The server determines the price, displays applicable taxes and the total before payment, and stores the final price and currency on the order. Price changes apply only to new orders.
- **Learning experience:** Give enrolled learners access to ordered modules and video or text lessons, with saved progress and resume capability. Prevent non-enrolled users from accessing protected content.
- **Learner dashboard:** Show enrolled courses, progress, completion status, and a continue-learning action; retain progress across sessions.
- **Assessments and completion:** Let learners submit quizzes, receive scores, and retry according to configured rules. Completion requires all mandatory lessons and passing all required quizzes.
- **Administration:** Authorized administrators can create, edit, publish, and archive courses and manage prices, lessons, users, and enrollments.

### Should-have requirements

- Administrative reporting for enrollment counts, completion rates, and payment status, plus learner order history.
- Downloadable completion certificates issued only after completion criteria are met. Certificate policy remains subject to approval.

### Experience and quality

- Apply a consistent, professional design system with clear typography, accessible contrast, and consistent controls, cards, and spacing.
- Support mobile (320-767 px: single-column cards and stacked checkout), tablet (768-1023 px: two-column catalog), and desktop (1024 px and above: three or four course columns). Provide appropriate navigation, touch-friendly controls, responsive video, and no horizontal page scrolling at supported widths.
- Target WCAG 2.2 AA, including keyboard navigation, visible focus, semantic labels, and video captions. Test current Chrome, Edge, Firefox, and Safari.
- Use HTTPS, secure password hashing, role-based authorization, input validation, rate limiting, safe session handling, and verified payment webhooks. Never store raw card data. Log administrative changes without exposing secrets.
- Target p75 largest contentful paint of 2.5 seconds or less on representative mobile connections. Paginate catalog results, optimize media, and monitor errors. Back up data daily and test restoration before launch.
- Collect only necessary personal data; publish privacy and refund policies and define retention and account deletion processes before launch.

## Technical scope

- **Required frontend:** React with reusable components, client-side routing, responsive CSS, form validation, and API integration.
- **Required backend:** Node.js and Express REST APIs for authentication, authorization, courses, orders, and progress. The backend validates requests and permissions and keeps secrets server-side.
- **Proposed data and integrations:** PostgreSQL, object storage with signed media URLs, a payment gateway with signed webhooks, transactional email, and a media CDN. These choices remain subject to confirmation.
- **Proposed entities:** User, Course, Module, Lesson, Enrollment, Progress, Quiz, Attempt, Order, and Payment. Enforce unique user/course enrollment, valid prices, and referential integrity.
- **Proposed API surface:** Registration and login; course listing and details; enrollment and order creation; payment webhook; learner enrollment listing and progress updates; quiz attempts; and admin-only course CRUD.

## Out of scope for MVP

Live classes, subscriptions, discussion forums, native mobile applications, an instructor marketplace, and advanced analytics are identified for later releases. No delivery commitment for those releases is established in the PRD.

## Commercial assumptions

The illustrative launch catalog uses INR and one-time course fees, including a free introductory course. Course names, durations, and prices in the PRD are proposals, not approved offerings. Taxes, refund rules, and access duration require business decisions.

## Delivery approach and release gates

1. **Phase 1:** UX, data model, authentication, and catalog.
2. **Phase 2:** Checkout, learning, and administration.
3. **Phase 3:** Accessibility, security, integration testing, and release readiness.

Release requires all Must requirements to pass end-to-end tests; payment sandbox and failure scenarios to pass; mobile, tablet, and desktop layouts to be verified; and no unresolved critical security or functional defects. Daily backup restoration must also be tested before launch. Dates depend on team capacity.

## Success measures

Track catalog-to-enrollment conversion, checkout success, course completion, active learners, and support issues. Proposed launch targets are at least 95% technical checkout success, excluding user cancellations and issuer declines, and at least 99.5% monthly availability. Establish conversion and learning baselines after launch.

## Open decisions and dependencies

Stakeholders must confirm the target audience, course inventory and INR prices, taxes, payment provider, access duration, refund rules, hosting, content ownership, certificate policy, and delivery timeline. Privacy and refund policies and retention and account deletion processes must be established before launch. Payment, media, email, and hosting arrangements depend on the selected providers and approved policies.
