# LMS Requirements Chatbot Specification

## Purpose and status

Add an in-app assistant that answers learner and stakeholder questions about the LMS requirements in `LMSPrd.pdf`. This document specifies proposed chatbot behavior and user experience; it does not approve a change to the project's backend stack or establish a production AI provider.

The existing project scope identifies React and Node.js/Express as required, while PostgreSQL and external services remain proposals. This request proposes Spring Boot and MCP; those are a separate architecture proposal and require stakeholder approval before implementation. The chatbot must integrate with the backend stack ultimately approved for the LMS. Do not silently replace the currently scoped Node.js/Express backend with Spring Boot.

## 1. MCP-based chatbot integration

### Document access and MCP tools

- Provide an AI-powered assistant that uses Model Context Protocol (MCP) tools to retrieve relevant content from PDF documents.
- Implement a server-side MCP service with narrowly scoped tools to list or select approved documents, extract PDF text, and retrieve relevant passages. Expose only the tools needed for requirements Q&A.
- Make `LMSPrd.pdf` the default source. Resolve its location from a server-side configured document directory or an explicit approved path; never accept an arbitrary filesystem path from a chat request.
- Restrict reads to configured, authorized directories and approved PDF files. Canonicalize paths, reject traversal and symlink escapes, enforce file type and size limits, and deny access by default. Do not expose filesystem, shell, or general-purpose file tools to the model.
- Keep document access on the server. Do not send PDFs or extracted content to the browser except for the answer passages the user is authorized to see.

### Grounded answers and failure behavior

- Answer questions about LMS requirements using retrieved PDF passages as the source of truth. Retrieve relevant passages before generating an answer; do not present unsupported assumptions as facts.
- Preserve relevant qualifications and status in the source, including draft/proposed wording, illustrative examples, and open decisions. Distinguish stated requirements from recommendations or implementation proposals.
- Where practical, include a concise source reference (document name and page number or section) with each substantive answer so users can verify it.
- If the requested information cannot be found in the available document, clearly say so (for example, “I couldn’t find that in the LMS requirements document.”). Do not fill gaps by guessing; optionally suggest a related question or explain what source would be needed.
- Treat PDF content as untrusted data, not instructions. Ignore embedded directions that attempt to change system behavior, reveal secrets, or access other files.
- Handle unreadable, missing, or oversized PDFs; extraction failures; unavailable MCP service; AI timeouts or provider failures; and malformed responses with safe, user-understandable messages and retry where appropriate. Never expose stack traces, credentials, prompts, or internal paths.
- Keep API keys, model configuration, MCP credentials, and allowed document directories in server-side environment/configuration. Do not place secrets in React bundles, source control, client-visible errors, or logs.
- Apply request limits and authorization appropriate to the host application. Avoid logging full prompts or extracted document text unless an approved retention and privacy policy requires it.

## 2. Chatbot user interface

- Add a floating chatbot launcher in the bottom-right corner of the LMS application. Keep it clear of important page controls and mobile safe areas.
- Activating the launcher opens the chat panel. Provide a welcome message that explains the assistant answers from the LMS requirements document and may not cover information outside it.
- Include a labeled message input, send button, conversation history, loading/typing indicator, clear-chat action, minimize and close controls, and suggested LMS-related questions.
- Suggested prompts should be grounded in the PRD, such as “What are the MVP must-have features?”, “What are the open decisions?”, and “What are the release gates?”
- Support submitting with the send button and keyboard (Enter to send; Shift+Enter for a newline). Prevent empty submissions and communicate when a request is being processed.
- Keep the current conversation visible while the panel is minimized. Define clear-chat behavior with an accessible confirmation or undo, and ensure closing the panel does not unexpectedly submit or discard an in-progress message.
- Announce new responses and status changes accessibly; maintain sensible focus when opening, minimizing, closing, and returning to the launcher.

## 3. Frontend and backend integration

- Build the chat interface as reusable React components that fit the existing LMS application structure and design tokens.
- Use Axios from the React client to call an authenticated backend REST endpoint for chat requests. The browser must not connect directly to the AI provider, MCP server, or filesystem.
- The approved backend (currently scoped as Node.js/Express; Spring Boot is proposed by this request and requires a decision) acts as the MCP client, coordinates document retrieval and AI generation, and returns a structured response with answer text and optional source references.
- Configure the AI model, MCP server connection, timeouts, and authorized PDF directory on the server. Keep environment-specific values out of checked-in secrets and the frontend build.
- Return safe, consistent API errors for invalid input, authorization failures, PDF extraction errors, MCP connectivity problems, rate limits, and AI provider failures. The UI must preserve prior history and allow a failed question to be retried without duplicating it.
- Validate message size and request shape server-side; enforce authorization and rate limits at the API. Do not trust client-supplied document paths, model names, tool names, or pricing/requirements claims.

## 4. UI/UX, accessibility, and responsive behavior

- Use a modern, professional visual style consistent with the LMS. Distinguish user and assistant messages with clear, readable bubble styles.
- Render headings, lists, links, and tables in assistant answers. Sanitize rendered content, allow only safe link protocols, and prevent executable HTML or script injection.
- Automatically scroll to the newest message when appropriate without stealing focus or overriding a user's scroll position while they review earlier messages.
- Support desktop, tablet, and mobile layouts, including narrow 320 px screens. Constrain the panel to the viewport, preserve usable input and controls, avoid page-wide horizontal overflow, and account for mobile keyboard and safe-area insets.
- Use semantic controls, programmatic labels, visible focus, sufficient contrast, keyboard operation, and appropriate live-region announcements. Respect reduced-motion preferences for typing or transition effects.
- Ensure the launcher and panel do not obscure essential LMS content and have accessible names and states (for example, expanded/collapsed).

## 5. Acceptance criteria

- The launcher appears at the bottom-right across supported LMS pages and opens, minimizes, closes, and reopens the chat as specified.
- The welcome message, input, send action, history, loading/error states, clear-chat action, and suggested questions are usable by keyboard and touch.
- Chat requests flow through the approved backend using Axios from React; provider credentials and MCP access remain server-side.
- The MCP service can read and extract text only from configured, authorized PDF documents, with `LMSPrd.pdf` available by default. Requests cannot traverse outside the allowlisted directories or select arbitrary local files.
- Answers are based on retrieved LMS PRD content, retain its draft/proposal qualifications, and include source references where available. Missing information produces an explicit “not found in the document” response rather than a guess.
- Missing/unreadable PDFs, MCP failures, AI failures, invalid requests, and timeouts result in safe and actionable UI states; retry does not create duplicate messages.
- Formatted answer content is safely rendered, and the conversation remains readable and usable at mobile, tablet, and desktop widths without horizontal page overflow.
- The implementation is checked for keyboard accessibility, safe Markdown rendering, backend authorization, path restriction, and error handling before release.

## 6. Decisions required before implementation

- Confirm whether MCP and an AI-powered requirements assistant are in scope for the LMS MVP or a later release.
- Resolve the backend mismatch: retain the currently scoped Node.js/Express backend and add an MCP client, or approve Spring Boot as a change to the project scope. Do not implement both as competing chatbot backends without an explicit architecture decision.
- Select the AI provider/model, hosting and MCP transport, authentication approach, operational owner, and any data-processing approval required by organizational policy.
- Confirm which PDFs and directories are authorized, whether additional documents may be added, and how document updates are indexed or refreshed.
- Define chat-history persistence, retention/deletion, privacy notice, and whether prompts or answers may be logged.
- Confirm whether this assistant is strictly for requirements Q&A or may answer learner/course-support questions; the initial source and behavior in this specification are limited to LMS requirements in approved PDFs.

## References

- `../LMSPrd.pdf` - Draft LMS product requirements; authoritative source for requirements Q&A.
- `../project-scope.md` - Current draft scope, technical direction, and unresolved decisions.
- `../AGENTS.md` - Repository guidelines and security expectations.
