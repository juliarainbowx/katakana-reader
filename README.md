<p align="center">
  <img src="docs/tsu.png" width="96" height="96" alt="A smiling katakana ツ" />
</p>

<h1 align="center">Katakana Reader</h1>

<p align="center">
  Practice reading katakana with 870 everyday Japanese loanwords.<br />
  <a href="https://yuliko.net/katakana-reader/"><strong>Start practicing →</strong></a>
</p>

## Try a word

Read **シャツ** aloud, then choose its English meaning.

1. Bed sheet
2. Shirt
3. Shower
4. Shampoo

<details>
<summary>Check your answer</summary>

**2. Shirt** (*shatsu*). Compare **シャツ** with **シーツ** (*shiitsu*, “bed sheet”).
Both end in the same **ツ** (*tsu*) you see in the app icon.

</details>

## How to practice

- **Practice** at your own pace. Check the reading in Latin letters (romaji) and the meaning after each answer.
- **Sprint** gives you 60 seconds to beat your best score. Each correct answer earns one point.
- Open **Stats** to see your daily streak, words read, and best sprint. Select a character to see your accuracy on words that use it.

Turn on **Hide answers until ready** to sound out each word before seeing the choices.
Press <kbd>Space</kbd> or <kbd>Enter</kbd> to reveal them, then <kbd>1</kbd>–<kbd>4</kbd> to answer.
In Practice, press <kbd>Space</kbd> or <kbd>Enter</kbd> again for the next word. Sprint advances automatically.

Both modes favor words containing characters you often miss. Each answer counts toward every base character in the word.
For example, **シャツ** counts toward シ, ヤ (the full-size form of ャ), and ツ.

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
| `npm run build` | Type-check the app and build it into `dist/`. |
| `npm run preview` | Serve the production build locally. |

## Contributing

The [React screens](src/components/) share a [TypeScript quiz engine](src/engine/) that selects words, builds questions, and tracks progress.

To add a word, follow the format of `['シャツ', 'shatsu', 'shirt']` in the [word list](src/data/words.ts).
Each katakana spelling and each English meaning must be unique. The app checks both when it loads the list.

Before submitting a change, run `npm run build` and try both modes locally.
Pushes to `main` trigger the [deployment workflow](.github/workflows/deploy.yml).
