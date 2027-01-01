# Third-party code

Parts of this site come from other projects. Each is used under the license
below.

| What | Where | From | License |
| --- | --- | --- | --- |
| Segmented control | `src/components/vendor/segmented-control.tsx`, and the `.seg` rules in `src/components/scene/scene.css` | [affectUI](https://affectui.com) | MIT, Copyright (c) 2026 Florian Höller (adfects) |
| Copy feedback hook | `src/lib/use-copy-feedback.ts` | [Arc UI](https://uiarc.dev) | MIT, Copyright (c) 2026 Elia Kuratli |
| Loading orb | the `thinking-orbs` package | [Libraries.dev](https://libraries.dev) | MIT, Copyright (c) 2026 Jakub Antalik |
| "Learn more" link hover | `src/app/globals.css`, `src/components/TextLink.tsx` | [transitions.dev](https://transitions.dev) | Transitions.dev License, Copyright (c) 2026 Jakub Antalik / Transitions.dev |

## MIT License

Applies to affectUI, Arc UI and thinking-orbs, each under its own copyright
line above.

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The typeface is [Overpass](https://github.com/RedHatOfficial/Overpass), under the SIL Open Font License 1.1, in `src/assets/fonts/OFL.txt`.

## Transitions.dev License

Copyright (c) 2026 Jakub Antalik / Transitions.dev

Applies to the link hover above. The part of the license that covers transition
snippets, in full, as published in the transitions.dev repository:

```
Permission is granted, free of charge, to any person or automated agent
obtaining these transitions to:

  - use them in unlimited personal and commercial projects;
  - copy, paste, and modify them freely;
  - ship them to end users as part of your own product or website;
  - install and run the skills in any coding agent (Claude Code, Cursor,
    GitHub Copilot, Codex, Gemini CLI, and others) to apply the transitions
    to your code.

Restriction: you may not redistribute the library itself. You may not
repackage, resell, or publish the collection (or a substantial part of it) as
a competing transitions library, motion pack, or animation kit. Use the
transitions in your products, not as a product of their own.

Templates and themes: with a Pro, Business, or Lifetime plan you may use the
transitions inside templates, themes, starter kits, and UI kits that you sell
or give away, as long as (1) the transitions are part of a larger design, not
the main thing being sold; (2) the template includes only the transitions it
actually uses, not the library or a substantial part of it; and (3) the
transitions.dev comment in each transition's code is kept. Buyers of your
template may use those transitions as part of it. A motion or animation pack
whose main selling point is the transitions is not allowed.

Full terms: https://transitions.dev/terms.html
```
