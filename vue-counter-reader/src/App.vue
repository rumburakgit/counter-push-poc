<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { BASE_URL } from './config.js'
import StatusPill from './components/StatusPill.vue'
import CounterCard from './components/CounterCard.vue'
import StatsCard from './components/StatsCard.vue'
import EventLog from './components/EventLog.vue'
import WriterCard from './components/WriterCard.vue'

const status = ref('connecting')
const currentValue = ref(null)
const previousValue = ref(null)
const eventsTotal = ref(0)
const eventsThisMinute = ref(0)
const intervals = ref([])
const connectedAt = ref(null)
const eventLog = ref([])
const uptimeTick = ref(0)
const MAX_LOG = 50

let source = null

function addLog(type, message) {
  eventLog.value.unshift({
    id: Date.now() + Math.random(),
    time: new Date().toLocaleTimeString('pl-PL'),
    type,
    message,
  })
  if (eventLog.value.length > MAX_LOG) {
    eventLog.value = eventLog.value.slice(0, MAX_LOG)
  }
}

function connectSSE() {
  if (source) {
    try { source.close() } catch {}
  }
  status.value = 'connecting'
  source = new EventSource(`${BASE_URL}/api/counter/stream`)

  source.addEventListener('counter-update', (e) => {
    let newVal
    try {
      newVal = JSON.parse(e.data).value
    } catch {
      addLog('ERR', 'JSON parse error')
      return
    }
    previousValue.value = currentValue.value
    currentValue.value = newVal
    eventsTotal.value++
    eventsThisMinute.value++
    const now = Date.now()
    intervals.value.push(now)
    if (intervals.value.length > 20) intervals.value.shift()
    addLog('PUSH', `counter-update → ${newVal}`)
  })

  source.onopen = () => {
    status.value = 'connected'
    connectedAt.value = Date.now()
    addLog('CONN', 'SSE stream established')
  }

  source.onerror = () => {
    status.value = 'error'
    addLog('ERR', 'Connection lost, reconnecting...')
  }
}

const delta = computed(() => {
  if (currentValue.value === null || previousValue.value === null) return null
  return currentValue.value - previousValue.value
})

const deltaLabel = computed(() => {
  if (delta.value === null) return ''
  return delta.value >= 0 ? `▲ +${delta.value}` : `▼ ${delta.value}`
})

const avgInterval = computed(() => {
  const arr = intervals.value
  if (arr.length < 2) return 'n/a'
  let sum = 0
  for (let i = 1; i < arr.length; i++) sum += arr[i] - arr[i - 1]
  const ms = sum / (arr.length - 1)
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`
})

const uptime = computed(() => {
  uptimeTick.value // reactive dependency on tick
  if (!connectedAt.value) return '—'
  const s = Math.floor((Date.now() - connectedAt.value) / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}h ${m % 60}m`
  if (m > 0) return `${m}m ${s % 60}s`
  return `${s}s`
})

function handleError(msg) {
  addLog('ERR', msg)
}

onMounted(() => {
  connectSSE()
  const minuteTimer = setInterval(() => { eventsThisMinute.value = 0 }, 60_000)
  const uptimeTimer = setInterval(() => { uptimeTick.value++ }, 1_000)
  onUnmounted(() => {
    clearInterval(minuteTimer)
    clearInterval(uptimeTimer)
    source?.close()
  })
})
</script>

<template>
  <div class="app">
    <header class="app-header">
      <span class="logo">counter<span class="dim">/</span>dashboard</span>
      <StatusPill :status="status" />
    </header>

    <div class="grid-2">
      <CounterCard :value="currentValue" :delta-label="deltaLabel" />
      <StatsCard
        :events-total="eventsTotal"
        :events-this-minute="eventsThisMinute"
        :avg-interval="avgInterval"
        :uptime="uptime"
      />
    </div>

    <EventLog :events="eventLog" />

    <WriterCard @error="handleError" />
  </div>
</template>

<style scoped>
.app {
  max-width: 860px;
  margin: 0 auto;
  padding: 24px 20px 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.logo {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.4px;
  color: var(--color-text);
}

.dim {
  color: var(--color-text-muted);
  font-weight: 300;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 600px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
