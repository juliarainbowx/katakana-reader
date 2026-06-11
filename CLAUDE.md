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

## Future ideas (not in v1)

- Confusable-pair drill rounds (シ/ツ, ソ/ン, ク/ケ/タ, ワ/ウ/フ)
- SRS scheduling across days; accuracy-over-time chart
- Audio (TTS) for words; reverse mode (English → pick katakana)
