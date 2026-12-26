---
name: web-design-guidelines
description: Review glennreyes.com UI for accessibility, responsive layout, keyboard interaction, focus, reduced motion, and visual consistency. Use for UI or UX audits and for verifying changes to navigation, dialogs, forms, or media.
---

# Review site UI

1. Use the requested files or routes. For a change review, start with the diff and follow the affected components to their route.
2. Read the [bundled Web Interface Guidelines](references/command.md). Use them as review prompts and apply the project's accessibility and design rules from [AGENTS.md](../../../AGENTS.md) first. Preserve the site's uniform Geist type size and black, white, and teal palette. Prefer native keyboard behavior on semantic controls and avoid duplicating it with custom handlers.
3. Check the interactions that changed. Cover accessible names, focus order and restoration, Escape dismissal, touch targets, responsive overflow, and reduced motion where applicable. Prefer native elements over equivalent ARIA roles. For a live calculation result, keep `<output>{message}</output>` mounted as the value changes. When editing a primitive, read the installed UI SDK docs under `node_modules/@ui-sdk/react/docs/`.
4. Run the relevant fixture suites. Start with `bun run test:e2e:fixture e2e/accessibility.spec.ts` for axe coverage. Add `e2e/navigation.spec.ts`, `e2e/newsletter.spec.ts`, or `e2e/personal-site.spec.ts` when the corresponding flow changed. Check state changes such as opening and closing a menu as well as static page markup.
5. Report confirmed findings by impact with the affected route, file and line, and a concrete fix. Identify which interactions the automated tests covered and which need manual verification.

The bundled rule snapshot has SHA-256 `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`. Its source and license are pinned to the same revision. [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/tree/434b7f91364665f2f733b310ec54809bf8f37937)

Adapted from [Vercel's web-design-guidelines skill](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines).
