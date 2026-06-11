# Katakana Reader

Web app for practicing **katakana word recognition** (reading, not typing). Yulia knows
about half the characters; the app serves real English loanwords as multiple-choice
questions and adaptively targets weak characters.

## Run

```
npm install
npm run dev      # vite dev server
npm run build    # tsc strict + vite build
```

Stack: Vite + React + TypeScript + Tailwind v4 + shadcn/ui (new-york style, dark mode
via `class="dark"` on `<html>`). State in localStorage (`katakana-reader-v1` for stats,
`katakana-reader-settings-v1` for settings).

## Architecture

- `src/data/words.ts` — ~530 curated loanwords `{ kana, romaji, en }`
- `src/data/kana.ts` — gojūon grid for the heatmap; `baseCharsOf()` maps voiced/small
  variants (ガ→カ, ャ→ヤ) to base characters so stats aggregate by shape
- `src/engine/stats.ts` — per-character attempt/miss counts, daily streak, sprint best
- `src/engine/selector.ts` — weighted-random word pick; weak chars weighted up,
  unseen chars medium-high (0.55) so coverage expands; smoothed miss rates
- `src/engine/quiz.ts` — builds 4-option questions; distractors prefer similar
  length + same first kana so choices test actual reading
- `src/engine/settings.ts` — user settings; currently `hideAnswers` (blur options
  until revealed, so the choices can't prompt the reading)
- `src/components/` — Menu (mode buttons + settings), QuestionCard (shared; handles
  the blur/reveal mechanic and keyboard input), Practice, Sprint, StatsView
- `src/components/ui/` — shadcn components (button, card, switch, progress, badge);
  add more with `npx shadcn@latest add <name>`

Keyboard: Space/Enter reveals hidden answers, 1-4 picks, Enter advances.

Miss attribution is per-word: a wrong answer credits a miss to *every* character in the
word; weak characters surface statistically over many answers.

## Decisions & why

- **No typing anywhere.** Yulia explicitly said typing-based kana methods don't work
  for her. Answer input is multiple-choice/clicking only — keep it that way.
- **Hide-answers mode** (menu toggle, off by default) exists because seeing English
  options lets you guess instead of decoding the kana — she asked for it after the
  options started influencing her reading. Blur, not removal, so layout doesn't shift.
- **Dark mode is the default** (hardcoded `class="dark"` in index.html); light theme
  vars exist in index.css but there's no toggle yet.
- Word dataset is 531 entries, all kana and all English meanings verified unique
  (duplicate meanings would break multiple choice — re-check if adding words).
- QuestionCard advances by **remount via `key={question.word.kana}`** — state resets
  (revealed/picked) come free; don't add manual reset logic.

## Gotchas

- `@vitejs/plugin-react` v6 requires **Vite 8** — that's why Vite was upgraded from 6.
- `npx shadcn add <component>` here wrote ONLY the component files: it did **not**
  generate `src/lib/utils.ts`, the theme CSS in `src/index.css`, or install
  clsx/tailwind-merge/cva/lucide — those were added by hand. Verify after future adds.
- shadcn components import from the consolidated `radix-ui` package (not
  `@radix-ui/react-*`).
- Custom theme tokens: `--color-success` and `--font-kana` (Hiragino) are defined in
  `src/index.css` `@theme inline` — used as `bg-success`, `font-kana`.
- No test framework. Verification = `npm run build` (strict tsc) + manual browser
  check. No Playwright installed; UI changes have not been screenshot-verified.

## Repo

Private GitHub: https://github.com/juliarainbowx/katakana-reader (gh CLI authed as
juliarainbowx). Single `main` branch, push directly.

## Future ideas (not in v1)

- Confusable-pair drill rounds (シ/ツ, ソ/ン, ク/ケ/タ, ワ/ウ/フ)
- SRS scheduling across days; accuracy-over-time chart
- Audio (TTS) for words; reverse mode (English → pick katakana)
