# Language Selection and Localization Specification

## Purpose and status

Provide a language selector on the LMS home page so visitors can view home page content in English, Hindi, or Kannada. This is a proposed experience requirement; it does not establish that translations have been approved. Have qualified language reviewers verify and approve translated text before release. Do not present unreviewed translations as final.

The existing LMS scope requires a consistent, responsive React experience. This specification describes the home page only; expanding localization to other application pages, emails, administrative content, or backend messages requires separate scope decisions.

## Requirements

### Language selector

- Add an accessible language-selection dropdown in the top-right area of the home page header, next to the existing sign-in/login action.
- Provide these options, using each language's native name in the selector:
  - English
  - हिन्दी (Hindi)
  - ಕನ್ನಡ (Kannada)
- Use English as the default language for first-time visitors and when a saved preference is unavailable or invalid.
- Indicate the current language in the selector and expose its expanded/current state to assistive technology.
- Keep the selector usable by keyboard, touch, and pointer. Provide a visible focus indicator and a sufficiently large touch target.

### Home page localization

- When the visitor selects a language, update all user-facing home page text dynamically without a full page reload. This includes, where present:
  - Header, navigation, sign-in/login action, and language selector labels.
  - Hero heading, supporting copy, calls to action, and decorative text that conveys meaning.
  - Section headings, descriptions, course labels, course details and availability messages.
  - Loading, empty, error, retry, and success messages.
  - Footer links, captions, and form labels, validation messages, and notices.
- Translate interface text through maintained locale resources rather than scattering inline conditional strings throughout components.
- Keep course names, provider names, and other proper names unchanged unless an approved translation is supplied. Keep course prices, currency values, and other data values unchanged by language selection; localize number formatting only when a language-specific format is approved and consistent with the data source.
- Ensure Hindi and Kannada characters render correctly with the selected fonts and fallbacks. Preserve the existing visual hierarchy, contrast, spacing, and responsive behavior across languages.
- Use smooth, unobtrusive transitions when text changes. Respect reduced-motion preferences, avoid layout jumps where practical, and do not disable navigation, forms, or other controls during a language change.
- Avoid mixed-language screens: every translatable home page string should have a translation or an explicit English fallback, with missing translations identified during development rather than silently omitted.

### Preference persistence

- Persist the selected language preference across page refreshes and subsequent visits on the same browser/device.
- Restore the saved preference before rendering home page text to avoid briefly displaying English when another language was saved.
- Store only the language code (for example, `en`, `hi`, or `kn`) in browser storage. Treat the stored value as untrusted input and fall back to English for unsupported values or storage errors.
- Changing the preference must take effect immediately and remain selected after navigating within the application and returning to the home page.

### Translation quality

- Maintain reviewed translations for English, Hindi, and Kannada in a consistent localization resource structure.
- Use qualified reviewers to check meaning, grammar, terminology, tone, punctuation, and consistency. Translation review should include UI context, not just isolated strings.
- Check text clipping, wrapping, truncation, and control widths at supported mobile (320–767 px), tablet (768–1023 px), and desktop (1024 px and above) widths.
- Keep translated labels and messages concise where space is constrained without losing meaning. Do not shorten or alter requirements, course details, or policies in a way that changes their meaning.

## Acceptance criteria

- English is shown for a first-time visitor with no valid saved language preference.
- The header displays a language dropdown next to the sign-in/login action with English, हिन्दी, and ಕನ್ನಡ options.
- Selecting any supported language updates all translatable home page content immediately, without a page reload or loss of form state, navigation state, or other functionality.
- The selected language remains active after a refresh, a return visit in the same browser, and navigation away from and back to the home page.
- Invalid or unavailable stored language values fall back safely to English.
- All translated strings are reviewed and approved; missing strings are detected during development and have a deliberate fallback.
- Hindi and Kannada text renders without missing glyphs, clipping, unintended overlap, or page-wide horizontal scrolling on supported mobile, tablet, and desktop layouts.
- The selector and language change are keyboard- and touch-accessible, and reduced-motion settings are respected.
- Loading, empty, error, retry, success, form validation, navigation, and course content states remain usable in every supported language.

## References

- `../project-scope.md` - Responsive LMS experience and confirmed React frontend direction.
- `../AGENTS.md` - Repository guidelines and supported responsive widths.
