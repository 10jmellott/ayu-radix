<script setup lang="ts">
import { computed, ref } from 'vue'
import { AYU_PANEL_BACKGROUNDS, type AyuPanelBackground } from '~/design-system/tokens'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'
import { useTauriRuntime } from '~/composables/useTauriRuntime'
import type { AyuAvatarTone } from '~/components/ayu/Avatar.vue'

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  tone: AyuAvatarTone
}

const { appearance, panelBackground } = useAyuTheme()
const { push } = useToast()
const { runtimeInfo } = useTauriRuntime()

const panelBgOptions = AYU_PANEL_BACKGROUNDS.map((p) => ({
  value: p.id,
  label: p.label,
}))

const glassTokenItems = computed(() => [
  {
    label: 'Card Surface',
    value: panelBackground.value === 'translucent' ? '--bg-elevated-translucent' : '--bg-elevated',
    mono: true,
  },
  {
    label: 'Panel Surface',
    value: panelBackground.value === 'translucent' ? '--bg-panel-translucent' : '--bg-panel',
    mono: true,
  },
  {
    label: 'Backdrop',
    value: panelBackground.value === 'translucent' ? 'blur(16px) saturate(1.25)' : 'none',
    mono: true,
  },
])

const showBanner = ref(true)
const settingsOpen = ref(false)
const drawerOpen = ref(false)
const confirmRejectOpen = ref(false)

const inviteName = ref('')
const inviteEmail = ref('')
const inviteError = ref('')

const members = ref<TeamMember[]>([
  { id: '1', name: 'Emmeline Labrie', email: 'emmeline@acme.dev', role: 'Admin', tone: 'secondary' },
  { id: '2', name: 'Zac Wight', email: 'zac@acme.dev', role: 'Engineer', tone: 'tertiary' },
  { id: '3', name: 'Poppy Nicholls', email: 'poppy@acme.dev', role: 'Design', tone: 'info' },
  { id: '4', name: 'Da-Xia Wu', email: 'daxia@acme.dev', role: 'Finance', tone: 'warning' },
])

function submitInvite() {
  const name = inviteName.value.trim()
  const email = inviteEmail.value.trim()
  if (!name || !email.includes('@')) {
    inviteError.value = 'Enter both a full name and a valid email address.'
    return
  }
  inviteError.value = ''
  members.value.unshift({
    id: String(Date.now()),
    name,
    email,
    role: 'Invited',
    tone: 'primary',
  })
  inviteName.value = ''
  inviteEmail.value = ''
  push({
    title: 'Invitation sent',
    description: `${name} (${email}) joined the workspace.`,
    variant: 'success',
  })
}

// Invoice state
const invoiceStatus = ref<'Pending' | 'Approved' | 'Rejected'>('Pending')
const invoiceTone = computed(() => {
  if (invoiceStatus.value === 'Approved') return 'success'
  if (invoiceStatus.value === 'Rejected') return 'error'
  return 'warning'
})

function approveInvoice() {
  invoiceStatus.value = 'Approved'
  push({
    title: 'Invoice #3463 approved',
    description: 'Scheduled $37,500 settlement via primary card.',
    variant: 'success',
  })
}

function rejectInvoice() {
  invoiceStatus.value = 'Rejected'
  confirmRejectOpen.value = false
  push({
    title: 'Invoice #3463 rejected',
    description: 'Vendor will be notified automatically.',
    variant: 'error',
    actionLabel: 'Undo',
    onAction: () => {
      invoiceStatus.value = 'Pending'
    },
  })
}

// Company card state
const cardFrozen = ref(false)
function toggleCardFreeze() {
  cardFrozen.value = !cardFrozen.value
  push({
    title: cardFrozen.value ? 'Company card frozen' : 'Company card reactivated',
    description: cardFrozen.value
      ? 'All outgoing charges on •••• 1846 are paused.'
      : 'Card •••• 1846 is active for team spending.',
    variant: cardFrozen.value ? 'info' : 'success',
  })
}

// Billing preferences
const billingRegion = ref('us')
const regionOptions = [
  { value: 'us', label: 'United States (USD)' },
  { value: 'eu', label: 'European Union (EUR)' },
  { value: 'jp', label: 'Japan (JPY)' },
]
const autoPay = ref(true)
const workspaceRetention = ref('30d')

const runtimeDataItems = computed(() => [
  { label: 'Runtime', value: runtimeInfo.value.runtime, mono: true },
  { label: 'Platform', value: `${runtimeInfo.value.platform} (${runtimeInfo.value.arch})`, mono: true },
  { label: 'Template', value: 'Nuxt 3 + Tauri v2', mono: false },
  { label: 'Version', value: `v${runtimeInfo.value.appVersion}`, mono: true },
])

const landscapeUrl = useAssetUrl('images/ayu-landscape.jpg')
</script>

<template>
  <div class="ws-grid">
    <!-- Translucent Glass & Surface Preview Banner -->
    <section class="ws-glass-banner" aria-label="Translucent Glass and Surface Preview">
      <div class="ws-glass-stage" :style="{ backgroundImage: `url('${landscapeUrl}')` }">
        <AyuCard variant="elevated" class="ws-glass-card">
          <header class="ws-card-head">
            <div class="ws-card-titles">
              <AyuText as="h2" variant="title-lg" tone="strong">
                Translucent Glass &amp; Surface Preview
              </AyuText>
              <AyuText as="p" variant="body-sm" tone="muted">
                Toggle between crisp opaque surfaces and frosted-glass blur floating over the Ayu twilight landscape.
              </AyuText>
            </div>
            <AyuBadge :tone="panelBackground === 'translucent' ? 'primary' : 'neutral'" mono>
              {{ panelBackground }}
            </AyuBadge>
          </header>

          <div class="ws-glass-controls">
            <AyuToggleGroup
              :model-value="panelBackground"
              :options="panelBgOptions"
              size="sm"
              aria-label="Panel background mode"
              @update:model-value="panelBackground = $event as AyuPanelBackground"
            />
            <AyuText variant="code-sm" tone="muted">
              Synced with Theme Customizer · {{ appearance }}
            </AyuText>
          </div>
        </AyuCard>

        <AyuCard variant="panel" padding="sm" class="ws-glass-metrics">
          <div class="ws-card-head">
            <AyuText variant="label-lg" tone="strong">Active Surface Tokens</AyuText>
            <AyuBadge tone="info" mono>{{ appearance }}</AyuBadge>
          </div>
          <AyuDataList :items="glassTokenItems" size="sm" />
        </AyuCard>
      </div>
    </section>

    <!-- Left Column -->
    <div class="ws-col-main">
      <AyuAlert
        v-if="showBanner"
        tone="info"
        dismissible
        @dismiss="showBanner = false"
      >
        All 35+ Radix-inspired UI primitives are powered by Ayu semantic CSS tokens with zero Radix npm packages.
      </AyuAlert>

      <AyuCard variant="elevated">
        <header class="ws-card-head">
          <div class="ws-card-titles">
            <AyuText as="h2" variant="title-lg" tone="strong">Your team</AyuText>
            <AyuText as="p" variant="body-sm" tone="muted">
              Invite and manage workspace members.
            </AyuText>
          </div>
          <div class="ws-card-actions">
            <AyuBadge tone="neutral" mono>{{ members.length }} members</AyuBadge>
            <AyuButton variant="secondary" size="sm" @click="settingsOpen = true">
              Settings
            </AyuButton>
          </div>
        </header>

        <form class="ws-invite-form" novalidate @submit.prevent="submitInvite">
          <div class="ws-invite-name">
            <AyuInput
              v-model="inviteName"
              label="Full name"
              placeholder="Danilo Sousa"
            />
          </div>
          <div class="ws-invite-email">
            <AyuInput
              v-model="inviteEmail"
              label="Email address"
              type="email"
              inputmode="email"
              icon="mail"
              placeholder="danilo@acme.dev"
            />
          </div>
          <div class="ws-invite-submit">
            <AyuButton type="submit" variant="primary" block>
              <AyuIcon name="personAdd" size="sm" />
              <span>Invite</span>
            </AyuButton>
          </div>

          <AyuAlert
            v-if="inviteError"
            tone="error"
            class="ws-invite-error"
          >
            {{ inviteError }}
          </AyuAlert>
        </form>

        <ul class="ws-member-list">
          <li v-for="member in members" :key="member.id" class="ws-member-row">
            <div class="ws-member-identity">
              <AyuAvatar :name="member.name" :tone="member.tone" size="md" />
              <div class="ws-member-copy">
                <AyuText variant="label-lg" tone="strong">{{ member.name }}</AyuText>
                <AyuText variant="code-sm" tone="muted">{{ member.email }}</AyuText>
              </div>
            </div>
            <AyuBadge tone="neutral">{{ member.role }}</AyuBadge>
          </li>
        </ul>
      </AyuCard>

      <!-- Desktop & Web Runtime Info Card -->
      <AyuCard variant="elevated">
        <header class="ws-card-head">
          <div class="ws-card-titles">
            <AyuText as="h2" variant="title-lg" tone="strong">Tauri / Web Runtime</AyuText>
            <AyuText as="p" variant="body-sm" tone="muted">
              Unified template shell that bridges Tauri v2 IPC on desktop and degrades cleanly on web.
            </AyuText>
          </div>
          <AyuButton variant="secondary" size="sm" @click="drawerOpen = true">
            <AyuIcon name="tune" size="sm" />
            <span>Inspector drawer</span>
          </AyuButton>
        </header>

        <AyuDataList :items="runtimeDataItems" />
      </AyuCard>
    </div>

    <!-- Right Column -->
    <div class="ws-col-side">
      <!-- Invoice Action Card -->
      <AyuCard variant="elevated">
        <header class="ws-card-head">
          <div class="ws-card-titles">
            <AyuText as="h2" variant="title-lg" tone="strong">Invoice #3463</AyuText>
            <AyuText as="p" variant="body-sm" tone="muted" tabular>
              Issued June 21 · Due July 21
            </AyuText>
          </div>
          <AyuBadge :tone="invoiceTone">{{ invoiceStatus }}</AyuBadge>
        </header>

        <div class="ws-invoice-lines">
          <div class="ws-invoice-line">
            <AyuText variant="body-md">Branding &amp; identity</AyuText>
            <AyuText variant="code-md" tabular>$20,000</AyuText>
          </div>
          <div class="ws-invoice-line">
            <AyuText variant="body-md">Marketing website</AyuText>
            <AyuText variant="code-md" tabular>$17,500</AyuText>
          </div>
          <AyuSeparator />
          <div class="ws-invoice-line">
            <AyuText variant="label-lg" tone="strong">Total</AyuText>
            <AyuText variant="code-md" tone="strong" tabular>$37,500</AyuText>
          </div>
        </div>

        <footer class="ws-card-footer">
          <AyuButton variant="destructive" size="sm" @click="confirmRejectOpen = true">
            Reject
          </AyuButton>
          <AyuButton variant="primary" size="sm" @click="approveInvoice">
            Approve
          </AyuButton>
        </footer>
      </AyuCard>

      <!-- Interactive Company Card -->
      <AyuCard variant="interactive" @activate="toggleCardFreeze">
        <header class="ws-card-head">
          <div class="ws-card-icon-title">
            <AyuIcon name="creditCard" size="lg" />
            <AyuText as="h2" variant="title-lg" tone="strong">Your company card</AyuText>
          </div>
          <AyuBadge :tone="cardFrozen ? 'info' : 'success'">
            {{ cardFrozen ? 'Frozen' : 'Active' }}
          </AyuBadge>
        </header>

        <div class="ws-card-number-row">
          <AyuText variant="code-md" tone="strong" tabular>4929 •••• •••• 1846</AyuText>
          <AyuText variant="code-sm" tone="muted" tabular>01 / 28</AyuText>
        </div>

        <AyuText as="p" variant="body-sm" tone="muted" class="ws-no-margin">
          {{
            cardFrozen
              ? 'Card is frozen. Click or press Enter to reactivate.'
              : 'Click this card to freeze or unfreeze spending.'
          }}
        </AyuText>
      </AyuCard>

      <!-- Billing Preferences -->
      <AyuCard variant="elevated">
        <AyuText as="h2" variant="title-lg" tone="strong" class="ws-no-margin">
          Billing Preferences
        </AyuText>

        <AyuSelect
          v-model="billingRegion"
          label="Billing Region"
          :options="regionOptions"
          mode="custom"
        />

        <AyuSeparator />

        <AyuSwitch
          v-model="autoPay"
          label="Auto-pay recurring invoices"
          description="Charge primary card automatically on due date"
        />
      </AyuCard>
    </div>

    <!-- Workspace Settings Dialog -->
    <AyuDialog
      v-model="settingsOpen"
      title="Workspace settings"
      description="Configure default retention and team permissions."
      variant="modal"
    >
      <div class="ws-dialog-stack">
        <AyuRadioGroup
          v-model="workspaceRetention"
          legend="Audit log retention"
          :options="[
            { value: '30d', label: '30 days (Standard)' },
            { value: '90d', label: '90 days (Pro)' },
            { value: '365d', label: '365 days (Enterprise)' },
          ]"
        />
        <AyuText as="p" variant="body-sm" tone="muted" class="ws-no-margin">
          Changes apply immediately across all active project members.
        </AyuText>
      </div>
      <template #footer="{ close }">
        <AyuButton variant="secondary" @click="close">Cancel</AyuButton>
        <AyuButton
          variant="primary"
          @click="
            close();
            push({ title: 'Workspace settings saved', description: `Retention set to ${workspaceRetention}.`, variant: 'success' })
          "
        >
          Save changes
        </AyuButton>
      </template>
    </AyuDialog>

    <!-- Reject Confirmation AlertDialog -->
    <AyuDialog
      v-model="confirmRejectOpen"
      title="Reject invoice #3463?"
      description="This action marks the $37,500 invoice as rejected and alerts the billing team."
      variant="alert"
    >
      <AyuText as="p" variant="body-md" class="ws-no-margin">
        Because this is an AlertDialog, backdrop clicks and Escape are blocked until you confirm or cancel.
      </AyuText>
      <template #footer="{ close }">
        <AyuButton variant="secondary" @click="close">Cancel</AyuButton>
        <AyuButton variant="destructive" @click="rejectInvoice">Confirm reject</AyuButton>
      </template>
    </AyuDialog>

    <!-- Slide-over Drawer -->
    <AyuDialog
      v-model="drawerOpen"
      title="Desktop & Web Shell Drawer"
      description="Inspect Tauri v2 capabilities and semantic theme variables."
      variant="drawer"
    >
      <div class="ws-dialog-stack">
        <AyuDataList :items="runtimeDataItems" />
        <AyuSeparator />
        <AyuCode block>pnpm dev        # Web SPA dev server
pnpm generate   # Static build for Web / Tauri
pnpm tauri:dev  # Native desktop window
pnpm test       # Vitest unit suite</AyuCode>
      </div>
      <template #footer="{ close }">
        <AyuButton variant="primary" @click="close">Done</AyuButton>
      </template>
    </AyuDialog>
  </div>
</template>

<style scoped>
.ws-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  align-items: start;
}

.ws-glass-stage {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
  align-items: end;
  min-height: 220px;
  padding: var(--space-5);
  border-radius: var(--radius-card);
  border: var(--border-width-thin) solid var(--border-default);
  background-size: cover;
  background-position: center;
  overflow: hidden;
  box-shadow: var(--shadow-2);
}

.ws-glass-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ws-glass-metrics {
  gap: var(--space-3);
}

@media (min-width: 1024px) {
  .ws-grid {
    grid-template-columns: 7fr 5fr;
  }

  .ws-glass-banner {
    grid-column: 1 / -1;
  }

  .ws-glass-stage {
    grid-template-columns: 7fr 5fr;
  }
}

.ws-col-main,
.ws-col-side {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.ws-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.ws-card-titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
  min-width: 0;
}

.ws-card-titles h2,
.ws-card-titles p,
.ws-no-margin {
  margin: 0;
}

.ws-card-actions,
.ws-card-icon-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ws-invite-form {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
  align-items: end;
  padding: var(--space-4);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

@media (min-width: 640px) {
  .ws-invite-form {
    grid-template-columns: 4fr 5fr 3fr;
  }
  .ws-invite-error {
    grid-column: 1 / -1;
  }
}

.ws-member-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ws-member-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block: var(--space-3);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.ws-member-row:first-child {
  border-top: none;
  padding-top: 0;
}

.ws-member-identity {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.ws-member-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.ws-invoice-lines {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
}

.ws-invoice-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ws-card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}

.ws-card-number-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ws-dialog-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
