<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps<{
  code: string
  /** Names the scrollable code for screen readers, e.g. "Button code". */
  label: string
}>()

// Just enough of a tokenizer for the gallery's own snippets; the text is always rendered as text
const SYNTAX =
  /(?<comment><!--.*?-->)|(?<string>"[^"]*"|'[^'\n]*')|(?<tag><\/[a-z][\w-]*|(?<!\w)<[a-z][\w-]*|(?<!=)\/?>)|(?<attr>[@:#]?[a-z][\w:.-]*(?=="))|(?<keyword>^(?:import(?: type)?|const|function)\b|\bfrom(?= '))/gim

const tokens = computed(() => {
  const out: { text: string; kind?: string }[] = []
  let end = 0
  for (const match of props.code.matchAll(SYNTAX)) {
    if (match.index > end) out.push({ text: props.code.slice(end, match.index) })
    const kind = Object.entries(match.groups!).find(([, text]) => text !== undefined)?.[0]
    out.push({ text: match[0], kind })
    end = match.index + match[0].length
  }
  out.push({ text: props.code.slice(end) })
  return out
})

const COPY_STATES = {
  idle: { icon: 'copy', text: 'Copy' },
  copied: { icon: 'check', text: 'Copied' },
  failed: { icon: 'error', text: 'Failed' },
}
const copyState = ref<keyof typeof COPY_STATES>('idle')
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    // Throws when permission is denied, and when there's no clipboard at all (plain http)
    await navigator.clipboard.writeText(props.code)
    copyState.value = 'copied'
  } catch {
    copyState.value = 'failed'
  }
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copyState.value = 'idle'
  }, 1500)
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <div class="gal-code">
    <div class="gal-code__bar">
      <AyuText variant="label-sm" tone="muted">Vue</AyuText>
      <AyuButton variant="ghost" size="sm" class="gal-code__copy" @click="copy">
        <AyuIcon :name="COPY_STATES[copyState].icon" size="sm" />
        <span aria-live="polite">{{ COPY_STATES[copyState].text }}</span>
      </AyuButton>
    </div>
    <!-- Focusable so the code can be scrolled from the keyboard -->
    <pre class="gal-code__pre ayu-text-code-sm" role="region" tabindex="0" :aria-label="label"><code><span
      v-for="(token, i) in tokens"
      :key="i"
      :class="token.kind && `gal-code__${token.kind}`"
    >{{ token.text }}</span></code></pre>
  </div>
</template>

<style scoped>
.gal-code {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
}

.gal-code__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);
  border-bottom: var(--border-width-thin) solid var(--border-subtle);
}

.gal-code__pre {
  flex: 1;
  min-height: 0;
  margin: 0;
  padding: var(--space-3);
  overflow: auto;
  overscroll-behavior-x: contain;
  color: var(--text-primary);
}

.gal-code__pre:focus-visible {
  outline-offset: calc(-1 * var(--border-width-strong));
}

/* The contrast-tuned text hues, since the --syn-* colors are too light for small text in Light */
.gal-code__tag { color: var(--text-accent-blue); }
.gal-code__attr { color: var(--text-accent-orange); }
.gal-code__string { color: var(--text-accent-green); }
.gal-code__keyword { color: var(--text-accent-purple); }
.gal-code__comment { color: var(--text-muted); }
</style>
