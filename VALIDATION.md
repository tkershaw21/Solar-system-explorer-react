# Validation record

- Production build passed with relative asset paths and separate React/Firebase chunks.
- ESLint passed with no application warnings.
- 13 component and input-validation tests passed.
- Local CSS validation passed: 370 declarations; 30 custom-property declarations checked for syntax.

## Firebase emulator and browser checks

- 10 Firebase rule checks: authentication, ownership, field validation, and no overwrite
- Logged-out direct route redirects to Home
- Signup returns user to requested protected page
- Contact saved with authenticated email and server timestamp
- Two-step catalog selection and direct-route refresh preserve signed-in access
- Browser Back returns to category
- Wrong current password displays an inline Firebase error
- Password change, logout, old-password rejection, and new-password login
- Two independent browser sessions receive the same Firebase catalog update
- No horizontal page overflow at 320, 390, 768, and 1366 pixels on five routes
- No browser runtime errors; six pages pass automated accessibility and rendered HTML validation

The emulator tests used a local demo Firebase project. Your public Project 5 Firebase configuration is included in the production build, but no test accounts or messages were created in the live project. Live credentials, deployed rules, real database contents, GitHub publication, and the final hosted URL still need verification.

The last visual review identified a stale logout confirmation after signing back in. That display was corrected and an additional regression test passed.

Online W3C validation was blocked by automatic approval review because it would send source code to an external service. Local HTML and CSS validation passed. Automated accessibility checks do not replace a complete screen-reader walkthrough.
