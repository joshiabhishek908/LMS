# Home Page Specification

## Comment

This document describes the proposed homepage and navigation for the Learning Management System (LMS). The repository scope is a draft for stakeholder review; course names, prices, policies, and other commercial details remain proposals until approved. This specification covers the frontend experience and does not replace the broader LMS product requirements.

## Main Topic: Responsive LMS Home Page

Create a responsive, accessible homepage for an LMS as a React single-page application (SPA). The page should help visitors discover courses and find registration and contact information.

### Subtopic: Project Setup

- Build the frontend with React.
- Create the React application using the `npx` command and Vite:

  ```bash
  npx create-vite@latest lms-frontend -- --template react
  cd lms-frontend
  npm install
  npm run dev
  ```

- Use reusable React components and a maintainable component structure.
- Use client-side routing for the navigation options so navigation stays within the SPA. A routing library such as React Router may be used.

### Subtopic: Navigation Options

Provide a consistent site header with these navigation options:

1. **Home** - Return to the homepage.
2. **Courses** - Open an accessible dropdown course catalog with course details and module submenus.
3. **Registration** - Open the learner registration screen or form.
4. **External Data** - Open the external user data view.
5. **Contact Us** - Open contact information or a contact form.

On small screens, make navigation usable with a compact menu that can be opened and closed by keyboard and touch. Clearly indicate the current page and provide working links for all options.

### Subtopic: Using Axios to Fetch External Data

- Add an **External Data** navigation option immediately after **Registration** and before **Contact Us**.
- Use Axios to make a `GET` request to `https://jsonplaceholder.typicode.com/users` and retrieve the user data.
- Display the response in a semantic, well-structured table. Include useful user fields such as name, username, email, phone, and company.
- Style the table consistently with the site's visual design, with clear column headings, readable spacing, and appropriate contrast.
- Make the table usable on mobile, tablet, and desktop. On narrow screens, allow an accessible horizontal-scroll table container or reflow rows into clearly labeled stacked fields; do not cause page-wide horizontal overflow.
- Show a clear loading indicator while the request is in progress, a helpful error message if the request fails, and an appropriate empty state if no users are returned.
- Keep the data view accessible with semantic table markup, keyboard-friendly scrolling when needed, and visible focus styling.

### Subtopic: Home Page Content and Courses

- Include a clear LMS introduction and a prominent action to explore courses.
- Include a featured or popular courses area when course data is available.
- Show course names and prices consistently with their course-detail views. Do not invent approved course offerings or pricing; use clearly identified sample content only during development.
- Include concise links or calls to action for registration and course browsing.
- Include a footer with relevant site navigation and contact details when those details are provided.
- Provide loading, empty, and error states for course content if it is retrieved from an API.

#### Using Axios to Fetch Course Data

- Fetch course data with Axios using `GET /api/courses`. The Courses API should return JSON catalog data and use the supplied course names, prices, and module lists below as illustrative seed data.
- Each course record must include an ID, name, description, price, currency, duration, difficulty level, and an array of modules. The prompt supplies course names, prices, and modules, but not approved descriptions, durations, or difficulty levels; obtain those values from the course data source rather than inventing them. Until supplied, represent missing values as `null` in the API response and show “To be confirmed” in the UI.
- Treat the supplied catalog and INR amounts as illustrative proposals, not approved offerings. For real orders, prices must come from the server and remain authoritative.
- Present **Courses** as a dropdown in the primary navigation. Each course appears as a nested submenu containing that course's modules. Show the course name and price in the submenu, and make its description, duration, and difficulty level available alongside the module list.
- Use the following JSON shape for the supplied course and module data:

  ```json
  [
    {
      "id": "mean-stack",
      "name": "MEAN Stack",
      "description": null,
      "price": 4999,
      "currency": "INR",
      "duration": null,
      "difficultyLevel": null,
      "modules": ["MongoDB", "Express.js", "Angular", "Node.js"]
    },
    {
      "id": "full-stack",
      "name": "Full Stack",
      "description": null,
      "price": 5999,
      "currency": "INR",
      "duration": null,
      "difficultyLevel": null,
      "modules": ["JavaScript", "Spring Boot", "MySQL"]
    }
  ]
  ```

- Format prices as INR (for example, **MEAN Stack — ₹4,999** and **Full Stack — ₹5,999**) while keeping the API value numeric and currency explicit.
- Make both dropdown levels usable by pointer, touch, and keyboard. Provide clear expanded/collapsed state, sensible focus behavior, and a way to close menus; do not rely on hover alone.
- Keep the menus professional and responsive across desktop, tablet, and mobile. On small screens, use tap-to-expand nested menus without causing horizontal page scrolling.
- Show a loading indicator while course data is fetched, a helpful error state with a retry action if the request fails, and an empty state if the API returns no courses.

### Subtopic: Responsive Design

- Support mobile widths from 320-767 px, tablet widths from 768-1023 px, and desktop widths from 1024 px and above.
- Use a single-column layout for course cards on mobile, a two-column layout on tablet, and three or four columns on desktop where space permits.
- Ensure content reflows without horizontal page scrolling at supported widths.
- Keep controls touch-friendly and text readable; adapt the header, cards, spacing, and images to the available viewport.

### Subtopic: Accessibility and Interaction

- Use semantic landmarks, headings in logical order, labeled form controls, and descriptive link text.
- Support keyboard navigation, visible focus indicators, and sufficient color contrast.
- Make menus, buttons, and forms operable with keyboard and touch.
- Add useful validation and safe, understandable error messages to the registration and contact forms.

### Subtopic: Acceptance Criteria

- The app starts successfully after following the React setup commands above.
- Home, Courses, Registration, External Data, and Contact Us are available in the SPA navigation and open the appropriate screen or section; Courses exposes the specified nested course/module dropdown.
- External Data fetches users from the specified endpoint with Axios `GET` and displays them in a responsive, accessible table with loading, error, and empty states.
- Courses fetches catalog JSON from `GET /api/courses` with Axios, displays the supplied course/module hierarchy and required course details, and provides loading, error, and empty states.
- The homepage and navigation adapt to mobile, tablet, and desktop widths without horizontal overflow.
- Course content has appropriate loading, empty, and error states when applicable.
- Core navigation and forms can be used by keyboard, and visible focus is maintained.
- No unapproved course, pricing, tax, refund, or policy details are presented as finalized.

## References

- `../project-scope.md` - Draft LMS scope and confirmed frontend direction.
- `../AGENTS.md` - Repository-specific guidance.
