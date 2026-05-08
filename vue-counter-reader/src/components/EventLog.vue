<script setup>
defineProps({
  events: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="card">
    <p class="card-label">Recent events</p>
    <div class="log" v-if="events.length">
      <div class="row" v-for="ev in events" :key="ev.id">
        <span class="ts">{{ ev.time }}</span>
        <span class="badge" :class="ev.type.toLowerCase()">{{ ev.type }}</span>
        <span class="msg">{{ ev.message }}</span>
      </div>
    </div>
    <div class="empty" v-else>Waiting for events…</div>
  </div>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 0.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-label {
  margin: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.log {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 240px;
  overflow-y: auto;
}

.row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
  line-height: 1.5;
}

.ts {
  font-family: 'DM Mono', monospace;
  font-size: 12px;
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.badge {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.badge.push { background: var(--color-green-bg); color: var(--color-green-text); }
.badge.conn { background: var(--color-blue-bg); color: var(--color-blue-text); }
.badge.err  { background: var(--color-red-bg);  color: var(--color-red-text); }

.msg {
  color: var(--color-text);
  word-break: break-all;
}

.empty {
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
