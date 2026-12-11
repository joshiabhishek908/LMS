# Sign In, Sign Up, and Role-Based Access Specification

## Purpose

Add secure sign-in and role-specific experiences for Admin, Faculty, and Student users to the existing LMS. Preserve existing registration and course data. Keep credentials and secrets in environment configuration; never place `.env` values in this specification or application source.

## 1. Sign In Navigation

- Add a **Sign In** button on the right side of the application header.
- Selecting **Sign In** opens the Login page within the application.
- Maintain the existing LMS visual style and responsive navigation behavior.

## 2. Login Form

Provide these fields and actions:

| Field or action | Control | Requirements |
| --- | --- | --- |
| Email | Email input | Required; validate format on the client and backend. |
| Password | Password input | Required; provide an accessible show/hide control. |
| User Type | Dropdown | Required; options are Admin, Faculty, and Student. The selected type must match the authenticated account's assigned role. |
| Submit | Button | Authenticate the user and show progress while submitting. |
| Sign Up | Link | Display **New user? Sign Up** below Submit and open the Sign Up form. |

- Show safe, helpful messages for invalid credentials and user-type/role mismatches without revealing whether a particular email is registered.
- Preserve entered email on an error; do not retain the password after an authentication failure.

## 3. Sign Up Form

Provide these fields and actions:

| Field | Control | Requirements |
| --- | --- | --- |
| Name | Text input | Required; trim whitespace and validate length. |
| Email | Email input | Required; validate format and reject an email already used by an account. |
| Password | Password input | Required; enforce and explain password-strength requirements; never store the plaintext password. |
| User Type | Dropdown | Select a permitted role. Public self-registration must not grant Admin or Faculty privileges. |
| Courses | Dropdown | Populate dynamically from the Courses API. Use it for student enrollment only; role-specific behavior must be enforced by the backend. |
| Remarks | Text area | Optional; validate and limit length. |
| Submit | Button | Create the account or report that approval is required. |

- Prevent duplicate accounts using a case-normalized, unique email constraint in the database.
- Student accounts may be self-registered, subject to validation and any configured approval process.
- Admin and Faculty accounts must be created or approved by an authorized administrator. Never trust a role supplied only by the browser.
- Show field-level validation and safe success, pending-approval, duplicate-email, and error messages. Keep entered non-password values when submission fails.

## 4. Role-Based Authentication and Authorization

- Implement authentication and authorization for Admin, Faculty, and Student roles.
- After successful authentication, route the user to the dashboard for their server-assigned role.
- Protect frontend routes for usability and enforce authorization on every protected backend endpoint; frontend route checks alone are not security controls.
- Users may access only the pages, records, and actions permitted for their role. Students may access only their own course and assignment information.
- Provide a Logout action for every authenticated role. Logout must invalidate the client session/token and clear protected client state.
- Use short-lived JWT access tokens, validate signature, expiry, and role claims on the backend, and avoid storing tokens in insecure browser storage. Define a secure refresh/session strategy if persistent login is required.

## 5. Admin Dashboard

Admins can:

- Add, view, update, and manage faculty members.
- Add, view, update, and manage courses.
- Assign courses to faculty members.
- View registered faculty and students, subject to privacy and least-privilege requirements.
- Approve or reject Faculty and Admin account requests.

All management operations must be authorized by the backend and validated before persistence.

## 6. Faculty Dashboard

Faculty can:

- Add and manage students associated with courses assigned to them, subject to the approved enrollment workflow.
- Create and assign assignments to individual students enrolled in their assigned courses.
- Provide assignment titles, descriptions, assigned dates, and due dates.
- View and manage only assignments they created or are authorized to manage.
- View students enrolled in their assigned courses.

The backend must verify faculty-to-course and student-to-course relationships for every operation.

## 7. Student Dashboard

Students can:

- View their enrolled courses.
- View and read assignments assigned to them.
- View assignment title, description, faculty name, assigned date, and due date.
- Access only their own enrollment and assignment information.

The backend must derive the student identity from the authenticated session/token rather than trusting a client-supplied student ID.

## 8. Spring Boot REST API Integration

- Implement the authentication and role-based REST APIs using Spring Boot.
- Use Entity, Repository, Service, and Controller layers with clear separation of concerns.
- Use Spring Security for authentication and endpoint authorization.
- Hash passwords with BCrypt. Plaintext passwords must never be logged or persisted.
- Issue and validate signed JWTs with configured secrets and expiry; do not hardcode signing keys.
- Use Axios from the React frontend to call the Spring Boot APIs. Centralize base URL, token attachment, and safe handling of authentication failures.
- Validate request bodies and path/query parameters on the backend; return consistent error responses without stack traces or sensitive details.
- Apply authorization checks to both individual records and related resources to prevent insecure direct-object access.

## 9. PostgreSQL Database Integration

- Use the existing PostgreSQL configuration from Spring Boot `application.properties`, with secrets supplied by environment variables or an untracked local configuration file.
- Create required tables only when they do not exist; reuse existing tables where applicable.
- Preserve existing data and avoid destructive or unnecessary schema changes. Use reviewed, versioned migrations for schema changes.
- Establish primary keys, foreign keys, indexes, and unique constraints that support the relationships and prevent duplicate accounts.
- Never store plaintext passwords, JWT signing secrets, or database credentials in the repository, browser, logs, or review reports.

| Table | Purpose |
| --- | --- |
| `users` | Store user profile and authentication data, including a BCrypt password hash and account status. |
| `roles` | Define Admin, Faculty, and Student roles. |
| `courses` | Store course details; reuse the current Courses API/catalog source where appropriate. |
| `faculty_courses` | Associate faculty members with courses they are authorized to teach. |
| `registration` | Reuse existing student course registrations where possible; do not duplicate or replace existing registration data. |
| `assignments` | Store assignments created by faculty for courses or students. |
| `student_assignments` | Associate assignments with students and track assignment-specific state if required. |

Define and document the keys and relationships before migrations. Account email uniqueness must be case-insensitive or use a normalized email value with a database unique constraint. Do not grant elevated roles based on signup form input.

## 10. UI and Accessibility Requirements

- Make Login, Sign Up, and role-specific dashboards professional, consistent with the existing LMS, and responsive on desktop, tablet, and mobile.
- Use visible labels, keyboard-accessible controls, focus states, and accessible show/hide password controls.
- Show loading indicators and clear validation, success, pending-approval, and error notifications.
- Prevent layout-wide horizontal scrolling on narrow screens and respect reduced-motion preferences.

## 11. Code Review

- Follow existing coding standards and project structure; use reusable components and maintain separation between frontend, API, and persistence layers.
- Before completing each newly created application page, follow the repository's **Code Reviewer** skill and save a new report at `code-reviews/<unique-directory>/CodeReview.html`.
- Preserve earlier reports; do not overwrite prior reports.

## Acceptance Criteria

- Header Sign In opens Login; the Sign Up link opens the Sign Up form.
- Login validates credentials and selected role and routes successful users to the correct role dashboard.
- Duplicate email signup is rejected; public signup cannot grant Admin or Faculty permissions.
- Passwords are BCrypt-hashed and never returned to the client or logged.
- Backend authorization protects routes and records for each role, including student-owned data.
- Logout clears the authenticated session/token and protected client state.
- Admin, Faculty, and Student dashboard functions match their role permissions and ownership relationships.
- APIs use Spring Boot, Spring Security, JWT, and Axios as specified, with validation and safe exception handling.
- PostgreSQL migrations preserve existing registrations and enforce required constraints and relationships.
- All pages are responsive, accessible, and include loading, success, and error states.
- Each newly created application page receives a separate Code Reviewer report.
