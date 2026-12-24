<p align="center">
  <img src="docs/tsu.png" width="96" height="96" alt="A smiling katakana ツ" />
</p>

<h1 align="center">Katakana Reader</h1>

<p align="center">
  Little app to practice reading katakana with 870 everyday Japanese loanwords.<br />
  <a href="https://www.yuliko.net/katakana-reader"><strong>Start practicing →</strong></a>
</p>

<table>
  <tr>
    <th width="33%">Practice</th>
    <th width="33%">Sprint</th>
    <th width="33%">Stats</th>
  </tr>
  <tr>
    <td><a href="docs/practice.png"><img src="docs/practice.png" alt="ピーチ (piichi) correctly matched to peach" /></a></td>
    <td><a href="docs/sprint.png"><img src="docs/sprint.png" alt="Four choices for タコス with 30 seconds left" /></a></td>
    <td><a href="docs/stats.png"><img src="docs/stats.png" alt="Daily streak, words read, best sprint, and character accuracy grid" /></a></td>
  </tr>
</table>

## How to use

- **Practice** at your own pace. Check the reading in Latin letters (romaji) and the meaning after each answer.
- **Sprint** gives you 60 seconds to beat your best score. Each correct answer earns one point.
- Open **Stats** to see your daily streak, words read, and best sprint. Select a character to see your accuracy on words that use it.

Turn on **Hide answers until ready** to sound out each word before seeing the choices.
Press <kbd>Space</kbd> or <kbd>Enter</kbd> to reveal them, then <kbd>1</kbd>–<kbd>4</kbd> to answer.
In Practice, press <kbd>Space</kbd> or <kbd>Enter</kbd> again for the next word. Sprint advances automatically.

Both modes favor words containing characters you often miss. A meaning question counts toward every base character in the word.
For example, **シャツ** counts toward シ, ヤ (the full-size form of ャ), and ツ.

### Focused practice

Scroll past the reading guide to practice **Beginner words**, **シ vs ツ**, or **ソ vs ン**.
Beginner words use two or three basic katakana. The pair quizzes alternate between naming
the underlined character and choosing the meaning of a word. Only the underlined character
counts toward accuracy on a character question.

Your streak and accuracy carry across all four word sets. Each set has its own Sprint record.
The app saves your progress and settings in your browser. Clearing site data resets them.

## Run locally

Use Node.js 22.12 or later and npm.

```sh
git clone https://github.com/juliarainbowx/katakana-reader.git
cd katakana-reader
npm ci
npm run dev
```

Open [localhost:5173/katakana-reader/](http://localhost:5173/katakana-reader/) or use the URL printed by Vite.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm test` | Check the lesson URLs, word lists, and quiz questions. |
| `npm run build` | Type-check the app and build it into `dist/`. |
| `npm run preview` | Serve the production build locally. |

## Contributing

The [React screens](src/components/) share a [TypeScript quiz engine](src/engine/) that selects words, builds questions, and tracks progress.

To add a word, follow the format of `['シャツ', 'shatsu', 'shirt']` in the [word list](src/data/words.ts).
Each katakana spelling and each English meaning must be unique. The app checks both when it loads the list.

Before submitting a change, run `npm test` and `npm run build`, then try both modes locally.
Pushes to `main` trigger the [deployment workflow](.github/workflows/deploy.yml).

## License

[MIT](LICENSE)
