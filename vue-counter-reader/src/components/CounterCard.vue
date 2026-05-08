<script setup>
defineProps({
  value: { type: Number, default: null },
  deltaLabel: { type: String, default: '' },
})
</script>

<template>
  <div class="card">
    <p class="card-label">Current value</p>
    <div class="counter-value">{{ value !== null ? value : '—' }}</div>
    <div class="delta" :class="deltaLabel.startsWith('▲') ? 'positive' : deltaLabel.startsWith('▼') ? 'negative' : ''">
      {{ deltaLabel || ' ' }}
    </div>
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
  align-items: center;
  justify-content: center;
  min-height: 140px;
  gap: 4px;
}

.card-label {
  margin: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.counter-value {
  font-family: 'DM Mono', monospace;
  font-size: 56px;
  font-weight: 300;
  line-height: 1;
  color: var(--color-text);
  letter-spacing: -2px;
}

.delta {
  font-size: 14px;
  font-weight: 500;
  min-height: 20px;
}
.delta.positive { color: var(--color-green-text); }
.delta.negative { color: var(--color-red-text); }
</style>
