<script setup lang="ts">
import {
  MOTION_TOKENS,
  SEMANTIC_COLOR_TOKENS,
  SPACING_TOKENS,
  TYPOGRAPHY_TOKENS,
} from '~/design-system/tokens'

const surfaceAndStatus = SEMANTIC_COLOR_TOKENS.filter(
  (t) => t.category === 'surface' || t.category === 'accent' || t.category === 'status'
)
const syntaxAndVcs = SEMANTIC_COLOR_TOKENS.filter(
  (t) => t.category === 'syntax' || t.category === 'vcs'
)
</script>

<template>
  <div class="pal-grid">
    <div class="pal-col">
      <!-- Semantic Surface, Accent & Status Tokens -->
      <AyuCard variant="elevated">
        <header class="pal-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Semantic Tokens</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Surface, accent, and status roles, remapped per theme.
          </AyuText>
        </header>
        <div class="swatch-grid">
          <div v-for="tok in surfaceAndStatus" :key="tok.name" class="swatch-tile">
            <span class="swatch-dot" :style="{ backgroundColor: `var(${tok.cssVar})` }" />
            <div class="swatch-copy">
              <span class="ayu-text-code-sm ayu-strong">{{ tok.name }}</span>
              <span class="ayu-text-body-sm ayu-muted">{{ tok.cssVar }}</span>
            </div>
          </div>
        </div>
      </AyuCard>

      <!-- Ayu 10-Role Syntax & 3-Role VCS Palette -->
      <AyuCard variant="elevated">
        <header class="pal-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Syntax Colors</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Ten syntax roles and three version control roles.
          </AyuText>
        </header>
        <div class="swatch-grid">
          <div v-for="tok in syntaxAndVcs" :key="tok.name" class="swatch-tile">
            <span class="swatch-dot" :style="{ backgroundColor: `var(${tok.cssVar})` }" />
            <div class="swatch-copy">
              <span class="ayu-text-code-sm ayu-strong">{{ tok.name }}</span>
              <span class="ayu-text-body-sm ayu-muted">{{ tok.cssVar }}</span>
            </div>
          </div>
        </div>

        <!-- Live Syntax-Highlighted Code Block -->
        <pre class="syn-preview ayu-text-code-sm"><code><span class="syn-kw">export const</span> <span class="syn-ent">AyuTheme</span> <span class="syn-op">=</span> {
  <span class="syn-tag">modes</span>: [<span class="syn-str">'light'</span>, <span class="syn-str">'mirage'</span>, <span class="syn-str">'dark'</span>],
  <span class="syn-fn">scaling</span>: <span class="syn-const">1.0</span>,
  <span class="syn-spec">pattern</span>: <span class="syn-re">/^ayu-radix-[a-z]+$/</span>,
};</code></pre>
      </AyuCard>

      <!-- Motion Choreography Table -->
      <AyuCard variant="elevated">
        <header class="pal-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Motion Tokens</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Durations and easings for micro-interactions.
          </AyuText>
        </header>
        <div class="motion-grid">
          <div v-for="m in MOTION_TOKENS" :key="m.name" class="motion-tile">
            <div class="motion-top">
              <span class="ayu-text-code-sm ayu-strong">{{ m.name }}</span>
              <AyuBadge tone="primary" mono>{{ m.duration }}</AyuBadge>
            </div>
            <span class="ayu-text-code-sm ayu-muted">{{ m.easing }}</span>
            <span class="ayu-text-body-sm">{{ m.use }}</span>
          </div>
        </div>
      </AyuCard>
    </div>

    <div class="pal-col">
      <!-- Typography Scale -->
      <AyuCard variant="elevated">
        <header class="pal-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Typography Scale</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Montserrat for interface text and Fira Code for code.
          </AyuText>
        </header>
        <div class="type-list">
          <div v-for="t in TYPOGRAPHY_TOKENS" :key="t.role" class="type-row">
            <div class="type-meta">
              <span class="ayu-text-code-sm ayu-strong">{{ t.role }}</span>
              <span class="ayu-text-code-sm ayu-muted">{{ t.spec }}</span>
            </div>
            <div :class="t.className" class="type-sample">{{ t.sample }}</div>
          </div>
        </div>
      </AyuCard>

      <!-- 9-Step Spacing Scale (Scales Live with Radix Scaling!) -->
      <AyuCard variant="elevated">
        <header class="pal-titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Spacing Scale</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Nine Radix steps that follow the scaling control.
          </AyuText>
        </header>
        <div class="space-list">
          <div v-for="sp in SPACING_TOKENS" :key="sp.token" class="space-row">
            <span class="ayu-text-code-sm ayu-strong space-label">{{ sp.token }}</span>
            <div class="space-bar-track">
              <div class="space-bar" :style="{ width: `var(${sp.cssVar})` }" />
            </div>
            <span class="ayu-text-code-sm ayu-muted tabular-nums">{{ sp.basePx }}px × scale</span>
          </div>
        </div>
      </AyuCard>
    </div>
  </div>
</template>

<style scoped>
.pal-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  align-items: start;
}

@media (min-width: 1024px) {
  .pal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Each column stacks on its own, so a tall card never leaves a gap beside it */
.pal-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  min-width: 0;
}

.pal-titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.no-m { margin: 0; }

.swatch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: var(--space-2);
}

.swatch-tile {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

.swatch-dot {
  width: var(--space-4);
  height: var(--space-4);
  border-radius: var(--radius-full);
  border: var(--border-width-thin) solid var(--border-default);
  flex-shrink: 0;
}

.swatch-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.syn-preview {
  margin: 0;
  padding: var(--space-4);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  overflow-x: auto;
  line-height: 1.65;
}

.syn-kw { color: var(--syn-keyword); }
.syn-ent { color: var(--syn-entity); }
.syn-op { color: var(--syn-operator); }
.syn-tag { color: var(--syn-tag); }
.syn-str { color: var(--syn-string); }
.syn-fn { color: var(--syn-func); }
.syn-const { color: var(--syn-constant); }
.syn-spec { color: var(--syn-special); }
.syn-re { color: var(--syn-regexp); }

.space-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.space-row {
  display: grid;
  grid-template-columns: 76px 1fr 96px;
  align-items: center;
  gap: var(--space-3);
}

.space-bar-track {
  height: var(--space-3);
  background-color: var(--surface-panel-bg);
  border-radius: var(--radius-badge);
  overflow: hidden;
  border: var(--border-width-thin) solid var(--border-subtle);
}

.space-bar {
  height: 100%;
  background-color: var(--accent-primary);
  border-radius: var(--radius-badge);
  transition: width var(--duration-surface-enter) var(--ease-out-expo);
}

.type-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.type-row {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-bottom: var(--space-2);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
}

.type-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.type-meta {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
}

.type-sample {
  overflow-wrap: anywhere;
}

.motion-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(248px, 1fr));
  gap: var(--space-3);
}

.motion-tile {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

.motion-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
</style>
