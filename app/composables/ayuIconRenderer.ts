import type { Component, InjectionKey } from 'vue'

/**
 * Injection key for the component `AyuIcon` uses to render names outside its built-in set.
 * The component receives `name` plus the sizing `class`:
 *
 *   app.provide(ayuIconRenderer, MyIcon)
 *
 * `Symbol.for` keeps the key identical if a bundler loads this module twice.
 */
export const ayuIconRenderer: InjectionKey<Component> = Symbol.for('ayu-radix:icon-renderer')
