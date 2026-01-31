<template>
  <div class="demo-page">
    <header class="demo-header">
      <h1>🩺 My Health Journey — Feedback Demo</h1>
      <p class="subtitle">Test de feedback module hieronder</p>
    </header>

    <main class="demo-main">
      <div class="demo-card">
        <h2>Feedback Widget</h2>
        <p>Klik op de knop om feedback te geven. Dit stuurt direct naar de Turso database en een Telegram notificatie.</p>
        <button class="open-btn" @click="feedbackOpen = true">
          💬 Feedback geven
        </button>
      </div>

      <div class="demo-card info">
        <h2>Hoe het werkt</h2>
        <ul>
          <li>🐛 <strong>Bug</strong> — Meld een probleem</li>
          <li>✨ <strong>Suggestie</strong> — Deel een idee</li>
          <li>❓ <strong>Vraag</strong> — Stel een vraag</li>
        </ul>
        <p class="muted">Feedback wordt opgeslagen in Turso DB en als notificatie naar Telegram gestuurd.</p>
      </div>
    </main>

    <!-- Feedback Modal -->
    <Transition name="modal">
      <div v-if="feedbackOpen" class="feedback-overlay" @click.self="feedbackOpen = false">
        <div class="feedback-modal">
          <div v-if="state === 'success'" class="feedback-success">
            <p>Bedankt voor je feedback! 🙏</p>
          </div>

          <template v-else>
            <div class="feedback-header">
              <h3>Feedback geven</h3>
              <button class="close-btn" @click="feedbackOpen = false">✕</button>
            </div>

            <div class="feedback-types">
              <button
                v-for="t in types"
                :key="t.value"
                class="type-btn"
                :class="{ active: selectedType === t.value }"
                @click="selectedType = t.value"
              >
                {{ t.icon }} {{ t.label }}
              </button>
            </div>

            <input
              v-model="title"
              type="text"
              class="input"
              :placeholder="types.find(t => t.value === selectedType)?.placeholder"
            />

            <textarea
              v-model="description"
              class="textarea"
              placeholder="Beschrijving (optioneel)"
              rows="4"
            />

            <p v-if="state === 'error'" class="error-msg">
              Er ging iets mis. Probeer het opnieuw.
            </p>

            <button
              class="submit-btn"
              :disabled="!title.trim() || submitting"
              @click="submit"
            >
              {{ submitting ? 'Bezig...' : 'Versturen' }}
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const types = [
  { value: 'bug', icon: '🐛', label: 'Bug', placeholder: 'Wat ging er mis?' },
  { value: 'suggestion', icon: '✨', label: 'Suggestie', placeholder: 'Wat zou je willen zien?' },
  { value: 'question', icon: '❓', label: 'Vraag', placeholder: 'Waar heb je een vraag over?' },
]

const feedbackOpen = ref(false)
const selectedType = ref('bug')
const title = ref('')
const description = ref('')
const submitting = ref(false)
const state = ref<'form' | 'success' | 'error'>('form')

function reset() {
  selectedType.value = 'bug'
  title.value = ''
  description.value = ''
  state.value = 'form'
}

async function submit() {
  submitting.value = true
  state.value = 'form'
  try {
    await $fetch('/api/feedback', {
      method: 'POST',
      body: {
        type: selectedType.value,
        title: title.value,
        body: description.value,
        metadata: {
          page_url: window.location.href,
          route: '/demo',
          user_agent: navigator.userAgent,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          app_version: 'demo-1.0',
        },
      },
    })
    state.value = 'success'
    setTimeout(() => { feedbackOpen.value = false; reset() }, 2000)
  } catch {
    state.value = 'error'
  } finally {
    submitting.value = false
  }
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f1f5f9; color: #1e293b; }

.demo-page { min-height: 100vh; display: flex; flex-direction: column; align-items: center; }

.demo-header {
  text-align: center;
  padding: 3rem 1rem 2rem;
}
.demo-header h1 { font-size: 1.75rem; }
.subtitle { color: #64748b; margin-top: 0.5rem; }

.demo-main {
  display: flex; gap: 1.5rem; padding: 0 1rem 3rem;
  max-width: 800px; width: 100%; flex-wrap: wrap;
}
.demo-card {
  flex: 1; min-width: 280px;
  background: #fff; border-radius: 12px; padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.demo-card h2 { margin-bottom: 0.75rem; font-size: 1.125rem; }
.demo-card p { color: #475569; line-height: 1.6; margin-bottom: 1rem; }
.demo-card ul { list-style: none; margin-bottom: 1rem; }
.demo-card li { padding: 0.25rem 0; }
.muted { font-size: 0.875rem; color: #94a3b8; }

.open-btn {
  background: #3b82f6; color: #fff; border: none; border-radius: 8px;
  padding: 0.75rem 1.5rem; font-size: 1rem; font-weight: 600; cursor: pointer;
}
.open-btn:hover { background: #2563eb; }

/* Modal */
.feedback-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 1rem;
}
.feedback-modal {
  background: #fff; border-radius: 12px; padding: 1.5rem;
  width: 100%; max-width: 480px; box-shadow: 0 8px 32px rgba(0,0,0,0.15);
}
.feedback-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.feedback-header h3 { font-size: 1.125rem; }
.close-btn { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #94a3b8; }

.feedback-types { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.type-btn {
  flex: 1; padding: 0.5rem; border: 2px solid #e2e8f0; border-radius: 8px;
  background: transparent; cursor: pointer; font-size: 0.875rem;
}
.type-btn:hover { border-color: #3b82f6; }
.type-btn.active { border-color: #3b82f6; background: rgba(59,130,246,0.1); }

.input, .textarea {
  width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;
  font-family: inherit; font-size: 1rem; margin-bottom: 0.75rem;
}
.input:focus, .textarea:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.2); }
.textarea { resize: vertical; min-height: 80px; }

.submit-btn {
  width: 100%; padding: 0.75rem; border: none; border-radius: 8px;
  background: #3b82f6; color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer;
}
.submit-btn:hover:not(:disabled) { opacity: 0.9; }
.submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.error-msg { color: #ef4444; font-size: 0.875rem; margin-bottom: 0.75rem; }
.feedback-success { text-align: center; padding: 2rem 0; font-size: 1.125rem; }

.modal-enter-active { transition: opacity 0.2s; }
.modal-leave-active { transition: opacity 0.15s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
