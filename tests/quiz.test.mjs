import assert from 'node:assert/strict'
import test from 'node:test'
import { runnerImport } from 'vite'

const { module: { lessons, lessonFromPath } } = await runnerImport('./src/data/lessons.ts', { base: '/katakana-reader/' })
const { module: { BASE_KANA, KANA_ROMAJI } } = await runnerImport('./src/data/kana.ts')
const { module: { WORDS } } = await runnerImport('./src/data/words.ts')
const { module: { nextQuiz } } = await runnerImport('./src/engine/quiz.ts')

test('direct lesson links select the right word lists', () => {
  assert.equal(lessonFromPath('/katakana-reader/'), undefined)
  for (const lesson of lessons) {
    const path = '/katakana-reader/' + lesson.slug
    for (const suffix of ['', '/', '/index.html']) assert.equal(lessonFromPath(path + suffix), lesson)
    const expected = WORDS.filter(({ kana }) => lesson.pair
      ? [...kana].some((ch) => lesson.pair.includes(ch))
      : [2, 3].includes(kana.length) && [...kana].every((ch) => BASE_KANA.includes(ch)))
    assert.deepEqual(lesson.words, expected)
  }
})

for (const lesson of [undefined, ...lessons]) {
  test(`${lesson?.slug ?? 'all'} stays in its pool and marks the right answer`, () => {
    const words = lesson?.words ?? WORDS
    const meanings = new Set(words.map((word) => word.en))
    let quiz
    for (let i = 0; i < 100; i++) {
      const previous = quiz
      quiz = nextQuiz(lesson, previous)
      const { word, targetIndex, options, answerIndex } = quiz.question
      assert.ok(meanings.has(word.en))
      assert.ok(!previous?.recent.includes(word.kana))
      assert.equal(new Set(options).size, options.length)
      if (lesson?.pair && i % 2 === 0) {
        assert.deepEqual(options, lesson.pair.map((ch) => KANA_ROMAJI[ch]))
        assert.equal(word.kana[targetIndex], lesson.pair[answerIndex])
      } else {
        assert.equal(targetIndex, undefined)
        assert.equal(options.length, 4)
        assert.ok(options.every((en) => meanings.has(en)))
        assert.equal(options[answerIndex], word.en)
      }
    }
  })
}
