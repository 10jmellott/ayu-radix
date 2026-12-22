<script setup lang="ts">
import type { DataListItem } from '~/components/ayu/DataList.vue'
import type { AyuTextVariant } from '~/components/ayu/Text.vue'
import { typographySnippets } from '~/data/gallerySnippets'
import { TYPOGRAPHY_TOKENS } from '~/design-system/tokens'

const PANGRAM = 'The quick brown fox jumps over the lazy dog.'

const fonts = [
  {
    name: 'Montserrat',
    role: 'Interface and prose',
    variable: '--font-sans',
    why: 'A geometric sans drawn from the old signage of the Montserrat neighborhood in Buenos Aires. Its tall x-height and wide, round letters stay legible in small labels and give headlines presence without a second display face.',
    weights: [
      { value: 400, label: 'Regular', use: 'Body text' },
      { value: 500, label: 'Medium', use: 'Labels' },
      { value: 600, label: 'Semibold', use: 'Titles and headlines' },
      { value: 700, label: 'Bold', use: 'Display and large headlines' },
    ],
    glyphs: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 & @ # % ? !',
  },
  {
    name: 'Fira Code',
    role: 'Code and shortcuts',
    variable: '--font-code',
    why: 'A monospaced face built on Mozilla’s Fira Mono with programming ligatures, so arrows and comparisons read as single symbols while the text underneath stays plain ASCII. Zero, O, one, l and I are all easy to tell apart.',
    weights: [
      { value: 400, label: 'Regular', use: 'Code and identifiers' },
      { value: 500, label: 'Medium', use: 'Keycaps' },
    ],
    glyphs: '0O 1lI {} [] () => -> != === <= >= && || :: ... /* */',
  },
]

/** What each text style is for, keyed by the AyuText variant. */
const USES: Record<AyuTextVariant, string> = {
  'display-lg': 'Hero numbers and one-word splashes',
  'headline-lg': 'Page titles',
  'headline-md': 'Section headings',
  'headline-sm': 'Subsection headings',
  'title-lg': 'Card titles',
  'title-md': 'Compact card and dialog titles',
  'body-lg': 'Lead paragraphs',
  'body-md': 'Default interface copy',
  'body-sm': 'Helper text and captions',
  'label-lg': 'Prominent control labels',
  'label-md': 'Buttons, fields and menu items',
  'label-sm': 'Eyebrows and dense metadata',
  'code-md': 'Code blocks',
  'code-sm': 'Inline code and shortcuts',
}

const tones = ['default', 'strong', 'muted', 'accent', 'success', 'error'] as const

const codeSample = `const fox = { speed: 'quick', color: 'brown' }
const dog = { mood: 'lazy' }

if (fox !== dog) fox.jump(() => dog)`

const details: DataListItem[] = [
  { label: 'Author', value: 'Lorem Ipsum' },
  { label: 'Published', value: '22 December 2026' },
  { label: 'Revision', value: 'a1b2c3d', mono: true, copyable: true },
  { label: 'Status', value: 'Reviewed', badgeTone: 'success' },
]
</script>

<template>
  <div class="typ">
    <header class="typ-titles">
      <AyuText as="h2" variant="headline-md" tone="strong" class="no-m">Typography</AyuText>
      <AyuText as="p" variant="body-lg" class="no-m typ-prose">
        Two families cover everything: Montserrat for the interface and Fira Code for anything you might
        type. Both are open source under the SIL Open Font License, and every size below follows the
        scaling control.
      </AyuText>
      <AyuText as="p" variant="body-sm" tone="muted" class="no-m typ-prose">
        The package sets the font stacks but ships no font files. Load both from Google Fonts or host
        them yourself, or the system fallbacks are used.
      </AyuText>
    </header>

    <div class="typ-grid">
      <AyuCard v-for="font in fonts" :key="font.name" variant="elevated">
        <div class="typ-font" :style="{ fontFamily: `var(${font.variable})` }">
          <span class="typ-font__mark ayu-strong" aria-hidden="true">Aa</span>
          <div class="typ-titles">
            <AyuText as="h3" variant="title-lg" tone="strong" class="no-m">{{ font.name }}</AyuText>
            <AyuText variant="body-sm" tone="muted">{{ font.role }} · {{ font.variable }}</AyuText>
          </div>
        </div>
        <AyuText as="p" variant="body-md" class="no-m">{{ font.why }}</AyuText>
        <ul class="typ-weights">
          <li v-for="weight in font.weights" :key="weight.value">
            <AyuText variant="label-sm" tone="muted">{{ weight.value }} {{ weight.label }} · {{ weight.use }}</AyuText>
            <span
              class="ayu-text-body-lg ayu-strong"
              :style="{ fontFamily: `var(${font.variable})`, fontWeight: weight.value }"
            >{{ PANGRAM }}</span>
          </li>
        </ul>
        <p class="typ-glyphs ayu-text-body-md ayu-muted" :style="{ fontFamily: `var(${font.variable})` }">
          {{ font.glyphs }}
        </p>
      </AyuCard>
    </div>

    <AyuCard variant="elevated">
      <header class="typ-titles">
        <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Text Styles</AyuText>
        <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
          The {{ TYPOGRAPHY_TOKENS.length }} variants of AyuText, also available as ayu-text-* classes.
          Specs are at 100% scaling.
        </AyuText>
      </header>
      <div class="typ-styles">
        <div v-for="style in TYPOGRAPHY_TOKENS" :key="style.role" class="typ-style">
          <div class="typ-style__meta">
            <span class="ayu-text-code-sm ayu-strong">{{ style.role }}</span>
            <span class="ayu-text-code-sm ayu-muted">{{ style.spec }}</span>
            <span class="ayu-text-body-sm ayu-muted">{{ USES[style.role] }}</span>
          </div>
          <div :class="style.className" class="typ-style__sample">{{ PANGRAM }}</div>
        </div>
      </div>
      <div class="typ-tones">
        <AyuText variant="label-sm" tone="muted">Tones</AyuText>
        <AyuText v-for="tone in tones" :key="tone" variant="label-lg" :tone="tone">{{ tone }}</AyuText>
      </div>
    </AyuCard>

    <div class="typ-grid">
      <div class="typ-col">
        <GalleryCard title="Article Text" :code="typographySnippets.article()">
          <article class="typ-article">
            <AyuText variant="label-sm" tone="accent">FIELD NOTES</AyuText>
            <AyuText as="h3" variant="headline-lg" tone="strong" class="no-m">Lorem ipsum dolor sit amet</AyuText>
            <AyuText as="p" variant="body-lg" class="no-m">
              Consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna
              aliqua, ut enim ad minim veniam.
            </AyuText>
            <AyuSeparator />
            <AyuText as="h4" variant="title-lg" tone="strong" class="no-m">Quis nostrud exercitation</AyuText>
            <AyuText as="p" variant="body-md" class="no-m">
              Ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in
              reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Run
              <AyuCode>pnpm dev</AyuCode> and press <AyuKbd>R</AyuKbd> to reload.
            </AyuText>
            <AyuText as="p" variant="body-md" class="no-m">
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit
              anim id est laborum. The quick brown fox jumps over the lazy dog, twice on Fridays.
            </AyuText>
            <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
              Figure 1. A lazy brown dog, unbothered by the quick fox.
            </AyuText>
          </article>
        </GalleryCard>

        <GalleryCard title="Data Details" :code="typographySnippets.details()">
          <AyuDataList :items="details" />
        </GalleryCard>
      </div>
      <div class="typ-col">
        <GalleryCard title="Keyboard Shortcuts" :code="typographySnippets.shortcuts()">
          <AyuText as="p" variant="body-md" class="no-m">
            Press <AyuKbd>⌘</AyuKbd> <AyuKbd>K</AyuKbd> to open the command palette, then
            <AyuKbd>↑</AyuKbd> <AyuKbd>↓</AyuKbd> to move and <AyuKbd>Enter</AyuKbd> to run.
          </AyuText>
          <dl class="typ-keys ayu-text-body-md">
            <dt>Save draft</dt>
            <dd><AyuKbd size="md">⌘</AyuKbd><AyuKbd size="md">S</AyuKbd></dd>
            <dt>Find in page</dt>
            <dd><AyuKbd size="md">Ctrl</AyuKbd><AyuKbd size="md">F</AyuKbd></dd>
            <dt>Close dialog</dt>
            <dd><AyuKbd size="md">Esc</AyuKbd></dd>
          </dl>
        </GalleryCard>

        <GalleryCard title="Code Blocks" :code="typographySnippets.code()">
          <AyuText as="p" variant="body-md" class="no-m">
            Inline code such as <AyuCode>useAyuTheme()</AyuCode> sits in a sentence. A block keeps its
            line breaks and scrolls sideways when it has to.
          </AyuText>
          <!-- Interpolated, because template whitespace inside a component collapses to one line -->
          <AyuCode block>{{ codeSample }}</AyuCode>
        </GalleryCard>

        <GalleryCard title="Callout Notes" :code="typographySnippets.callouts()">
          <AyuCallout tone="info" title="Lorem ipsum">
            Dolor sit amet, consectetur adipiscing elit. Press <AyuKbd>?</AyuKbd> for help.
          </AyuCallout>
          <AyuCallout tone="warning" title="Sed do eiusmod">
            Run <AyuCode>pnpm generate</AyuCode> before tempor incididunt ut labore.
          </AyuCallout>
        </GalleryCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.typ {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.typ-titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.no-m { margin: 0; }

.typ-prose { max-width: 72ch; }

.typ-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}

@media (min-width: 1024px) {
  .typ-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Each column stacks on its own, so a tall card never leaves a gap beside it */
.typ-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.typ-font {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.typ-font__mark {
  font-size: var(--text-display-lg);
  line-height: var(--text-display-lg-lh);
  font-weight: var(--font-weight-semibold);
}

.typ-weights {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.typ-weights li {
  display: flex;
  flex-direction: column;
}

.typ-glyphs {
  margin: auto 0 0;
  padding-top: var(--space-3);
  border-top: var(--border-width-thin) solid var(--border-subtle);
  overflow-wrap: anywhere;
}

.typ-styles {
  display: flex;
  flex-direction: column;
}

.typ-style {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1) var(--space-5);
  align-items: center;
  padding-block: var(--space-3);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
}

@media (min-width: 768px) {
  .typ-style {
    grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
  }
}

.typ-style__meta {
  display: flex;
  flex-direction: column;
}

.typ-style__sample {
  overflow-wrap: anywhere;
}

.typ-tones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
}

.typ-article {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.typ-keys {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-2) var(--space-4);
  align-items: center;
  margin: 0;
}

.typ-keys dd {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-1);
  margin: 0;
}
</style>
