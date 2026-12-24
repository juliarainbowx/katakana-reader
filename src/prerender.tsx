import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import App from './App'
import { basePath, lessons, pageTitle, type Lesson } from './data/lessons'
import { WORDS } from './data/words'

const home = new URL(basePath, 'https://www.yuliko.net').href.replace(/\/$/, '')
const image = `${home}/share.png`

function Metadata({ lesson }: { lesson?: Lesson }) {
  const title = pageTitle(lesson)
  const url = lesson ? `${home}/${lesson.slug}` : home
  const description = lesson?.description ??
    `Practice reading katakana with ${WORDS.length} everyday Japanese words. Take a free quiz, try a 60-second speed test, and track your progress.`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: lesson?.title ?? 'Katakana Reader',
    url, image, description,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    inLanguage: 'en',
    isAccessibleForFree: true,
  }

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Katakana Reader practice quiz and character progress chart" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </>
  )
}

const template = readFileSync('dist/index.html', 'utf8')
const root = '<div id="app"></div>'
const title = '<title>Katakana Reader</title>'
if (!template.includes(root) || !template.includes(title)) throw new Error('Missing app root or title in built HTML')

for (const lesson of [undefined, ...lessons]) {
  const directory = join('dist', lesson?.slug ?? '')
  const metadata = renderToStaticMarkup(<Metadata lesson={lesson} />)
  const markup = renderToString(<App lesson={lesson} />)
  const html = template.replace(title, () => metadata).replace(root, () => `<div id="app">${markup}</div>`)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'index.html'), html)
}
