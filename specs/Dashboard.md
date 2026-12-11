# Admissions Dashboard Specification

## Purpose

Provide an at-a-glance dashboard for admissions saved in the PostgreSQL `registration` table. The dashboard is part of the existing React single-page LMS application and uses the Express API; database credentials remain in the local environment configuration and are never exposed to the browser.

## 1. Data Fetching

- Add a Node.js/Express API endpoint that retrieves the current registration data needed for dashboard metrics from PostgreSQL.
- Use parameter-free aggregate queries or server-side aggregation to return total admissions, course-wise counts, and location-wise counts. Do not expose learner email addresses or other unnecessary personal information to the dashboard.
- The frontend must call the API with Axios `GET` and refresh the data on page entry and when the user requests a refresh.
- Handle database/API failures with safe messages that do not reveal credentials, SQL, or database internals.

## 2. Dashboard Metrics

Display summary cards for:

- Total number of admissions.
- Admissions per course.
- Admissions per location.
- Course with the highest number of admissions.
- Location with the highest number of admissions.

For an empty database, show zero admissions and clear empty-data messages rather than rendering misleading charts. If multiple courses or locations tie for the highest count, communicate the tie clearly.

## 3. Comparison Charts

- Create a colorful, interactive **Course-wise Admission Chart**.
- Create a colorful, interactive **Location-wise Admission Chart**.
- Charts must reflect the latest aggregate data returned by the API.
- Include clear titles, category labels, admission-count values, a legend, and accessible tooltips on each data bar.
- Keep chart labels and controls usable on narrow screens; avoid page-wide horizontal scrolling.

## 4. Dashboard Navigation

- Add a **Dashboard** link to the application footer.
- Selecting it opens the dashboard within the existing single-page application.

## 5. UI and States

- Use professional, colorful summary cards and charts consistent with the current LMS design.
- Support desktop, tablet, and mobile layouts with keyboard focus indicators and accessible chart descriptions.
- Show a visible loading state, a retryable error state, and an informative empty state.

## Acceptance Criteria

- The dashboard obtains current registration aggregates from PostgreSQL through the Express API using Axios `GET`.
- Total, course, location, highest-course, and highest-location metrics match the stored registration data.
- Both charts show labels, values, legend information, and interactive tooltips, and can be refreshed.
- The footer Dashboard link opens the dashboard route in the SPA.
- Loading, error, and empty states are handled; the layout remains usable on mobile without horizontal page scrolling.
