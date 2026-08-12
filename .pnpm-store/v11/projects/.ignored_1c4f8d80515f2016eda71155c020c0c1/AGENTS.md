# Beiji Studio UI coding rules

These rules apply to every frontend change in this project.

- API request and response types must have `/** ... */` documentation comments and must mirror backend DTO semantics.
- Do not use unexplained status strings, event names, intervals, retry limits, preview counts, or dimensions. Define named constants or union/enum types.
- Non-trivial business flows use numbered comments such as `// 1、...`, `// 2、...`, `// 2.1、...`, and `// 2.2、...`.
- List pages consume bounded summary APIs. Fetch complete metadata and original media only when the user explicitly opens a detail or preview.
- Real-time task updates patch existing rows; they must not replace stable image URLs or refetch the entire page.
- Every long-lived request must support cancellation, reconnection, page visibility changes, and cleanup during component unmount.
- Touched files must pass TypeScript checking, ESLint, and the production build.
