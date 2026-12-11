# Learner Registration Specification

## Purpose

Provide a responsive registration experience that lets a learner register for a course, validates duplicate registrations, and stores successful registrations in PostgreSQL. This document specifies the behavior; credentials and other secrets must remain in the local environment configuration and must not be copied into this file or source code.

## 1. Registration Form

- Selecting **Registration** in the site navigation opens the registration form in the LMS single-page application.
- Provide these required fields:

  | Field | Control | Requirements |
  | --- | --- | --- |
  | Name | Text input | Required; trim leading and trailing whitespace. |
  | Email | Email input | Required; validate email format on the client and server. |
  | Course | Dropdown | Required; populate options dynamically from the Courses API. Show a useful loading, unavailable, and empty state while obtaining options. |
  | Location | Text input | Required; trim leading and trailing whitespace. |
  | Submit | Button | Submit the registration and show progress while the request is in flight. |

- Associate visible labels with all inputs, show field-level validation messages, and preserve entered values when validation or a request fails.
- Present the form in a clear, professional layout consistent with the LMS visual design. Support mobile, tablet, and desktop without horizontal page scrolling; keep controls touch-friendly and keyboard accessible.

## 2. PostgreSQL Database Integration

- Connect the Node.js and Express backend to PostgreSQL using configuration supplied through environment variables loaded from the local `.env` file.
- Never hardcode database usernames, passwords, hosts, ports, connection strings, or other credentials in source code, this specification, logs, or committed configuration.
- Keep `.env` out of version control. If an example configuration is needed, create an `.env.example` containing variable names and non-secret placeholders only.
- Create the `registration` table if it does not already exist. Use a schema equivalent to:

  ```sql
  CREATE TABLE IF NOT EXISTS registration (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    course_id TEXT NOT NULL,
    location TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT registration_email_course_unique UNIQUE (email, course_id)
  );
  ```

- Store `course_id` using the same stable identifier returned by the Courses API. Keep price and course details authoritative in the course catalog/service rather than accepting client-supplied price data during registration.
- Use parameterized SQL for all values. Handle connection, initialization, and query errors without exposing credentials or database internals to the client.

## 3. Registration API and Duplicate Validation

- Submit the form with Axios `POST` to `POST /api/registrations`.
- Send only the fields required to register:

  ```json
  {
    "name": "Learner name",
    "email": "learner@example.com",
    "courseId": "mean-stack",
    "location": "City or region"
  }
  ```

- Validate and normalize the request on the backend before writing to the database. Confirm that the requested course ID exists in the Courses API/catalog.
- Check for an existing registration using the normalized email address and course ID before inserting. The database unique constraint on `(email, course_id)` is the final protection against concurrent duplicate submissions.
- An existing registration for the same email and course returns a conflict response and this exact message:

  **You are already registered for this course.**

- A new registration returns a success response and this exact message:

  **Registration completed successfully.**

- A learner may register for multiple courses with the same email address. Only a repeated email/course pair is a duplicate.

## 4. Validation, Loading, and User Feedback

- Validate required fields, email format, string lengths, and course existence in both frontend and backend code. Backend validation is authoritative.
- Disable the submit button while submitting and show a visible, accessible loading indicator.
- Show clear field validation, informational, success, and error messages. Use the exact duplicate and success messages specified above.
- Reset the form only after a successful registration. Keep user-entered values on duplicate, validation, network, or server errors so the learner can correct or retry.
- Handle at least these API outcomes:

  | Outcome | Suggested HTTP status | UI behavior |
  | --- | --- | --- |
  | Registration created | `201 Created` | Show the success message and reset the form. |
  | Duplicate email/course | `409 Conflict` | Show the exact duplicate message; keep the form values. |
  | Invalid or missing input | `400 Bad Request` or `422 Unprocessable Content` | Show actionable field-level validation messages. |
  | Course not found or unavailable | `404 Not Found` or `422 Unprocessable Content` | Ask the learner to select an available course; refresh the options if appropriate. |
  | Database or unexpected server error | `500 Internal Server Error` | Show a safe retry message without implementation details. |
  | Network failure | No response | Show a connection message and preserve the entered values. |

## 5. Accessibility and Acceptance Criteria

- The Registration navigation option opens the registration form, and the Course dropdown reflects the current Courses API data.
- All fields are required, have programmatic labels, and can be completed using keyboard or touch.
- Invalid input is rejected on both client and server; database credentials and SQL details are never returned to the browser.
- Submitting a valid registration uses Axios `POST /api/registrations` and displays a loading state.
- A duplicate email/course pair is rejected by the API and database constraint with the specified message; one email can register for different courses.
- Successful registration is persisted in PostgreSQL, displays the specified success message, and resets the form.
- The form remains readable and usable across mobile, tablet, and desktop layouts with visible focus and no page-wide horizontal scrolling.

## Configuration Note

Load the existing local `.env` configuration in the backend environment. Keep its contents private and uncommitted; do not include actual credential values in source files, examples, logs, generated reports, or this specification.
