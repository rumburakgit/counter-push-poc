import EventSource from 'eventsource';
import blessed from 'blessed';

// --- CLI args ---
const args = process.argv.slice(2);
const getArg = (name, def) => {
    const i = args.indexOf(name);
    return i !== -1 && args[i + 1] ? args[i + 1] : def;
};
const host = getArg('--host', 'localhost:8080');
const historyLimit = parseInt(getArg('--history', '20'), 10);
const streamUrl = `http://${host}/api/counter/stream`;

// --- State ---
const state = {
    currentValue: null,
    previousValue: null,
    eventsTotal: 0,
    eventsThisMinute: 0,
    intervals: [],
    connectedAt: Date.now(),
    status: 'connecting',
    history: [],
};

// --- Blessed screen ---
const screen = blessed.screen({
    smartCSR: true,
    title: 'SSE Counter Dashboard',
});

// Header
const header = blessed.box({
    top: 0,
    left: 0,
    width: '100%',
    height: 1,
    content: '  SSE Counter Dashboard          {bold}[q]{/bold} quit  {bold}[r]{/bold} reconnect  {bold}[c]{/bold} clear history',
    tags: true,
    style: { fg: 'white', bg: 'blue', bold: true },
});

// Counter box (left)
const counterBox = blessed.box({
    top: 1,
    left: 0,
    width: '40%',
    height: 7,
    border: { type: 'line' },
    style: { border: { fg: 'white' } },
    valign: 'middle',
    align: 'center',
    tags: true,
});

// Stats box (right)
const statsBox = blessed.box({
    top: 1,
    left: '40%',
    width: '60%',
    height: 7,
    border: { type: 'line' },
    label: ' Stats ',
    tags: true,
    style: { border: { fg: 'white' }, label: { fg: 'yellow' } },
    padding: { left: 1, top: 0 },
});

// Connection box
const connBox = blessed.box({
    top: 8,
    left: 0,
    width: '100%',
    height: 3,
    border: { type: 'line' },
    label: ' Connection ',
    tags: true,
    style: { border: { fg: 'white' }, label: { fg: 'yellow' } },
    padding: { left: 1, top: 0 },
});

// History box
const historyBox = blessed.box({
    top: 11,
    left: 0,
    width: '100%',
    bottom: 0,
    border: { type: 'line' },
    label: ' Recent events ',
    tags: true,
    style: { border: { fg: 'white' }, label: { fg: 'yellow' } },
    padding: { left: 1, top: 0 },
    scrollable: true,
    alwaysScroll: true,
    scrollbar: { ch: '│', style: { fg: 'white' } },
});

screen.append(header);
screen.append(counterBox);
screen.append(statsBox);
screen.append(connBox);
screen.append(historyBox);

// --- Helpers ---
function timestamp() {
    const d = new Date();
    const pad = (n, w = 2) => String(n).padStart(w, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

function uptime() {
    const ms = Date.now() - state.connectedAt;
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    if (h > 0) return `${h}h ${m % 60}m`;
    if (m > 0) return `${m}m ${s % 60}s`;
    return `${s}s`;
}

function avgInterval() {
    if (state.intervals.length < 2) return 'n/a';
    const diffs = [];
    for (let i = 1; i < state.intervals.length; i++) {
        diffs.push(state.intervals[i] - state.intervals[i - 1]);
    }
    const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    return avg < 1000 ? `${Math.round(avg)}ms` : `${(avg / 1000).toFixed(1)}s`;
}

function badge(type) {
    const styles = {
        PUSH: '{green-bg}{black-fg}[PUSH]{/black-fg}{/green-bg}',
        CONN: '{blue-bg}{white-fg}[CONN]{/white-fg}{/blue-bg}',
        ERR:  '{red-bg}{white-fg}[ERR]{/white-fg}{/red-bg}',
    };
    return styles[type] ?? `[${type}]`;
}

function statusDot() {
    const map = {
        connected:    '{bright-green-fg}●{/bright-green-fg} connected',
        connecting:   '{yellow-fg}●{/yellow-fg} connecting',
        reconnecting: '{yellow-fg}●{/yellow-fg} reconnecting',
        error:        '{red-fg}●{/red-fg} error',
    };
    return map[state.status] ?? state.status;
}

function logEvent(type, message) {
    const ts = timestamp();
    state.history.push({ ts, type, message });
    if (state.history.length > historyLimit) state.history.shift();
}

// --- Render ---
let lastEventAt = null;

function render() {
    // Counter
    const val = state.currentValue !== null ? state.currentValue : '—';
    counterBox.setContent(
        `\n{bright-green-fg}{bold}        ${val}{/bold}{/bright-green-fg}\n    CURRENT VALUE`
    );

    // Stats
    statsBox.setContent(
        [
            `Events received:  ${String(state.eventsTotal).padStart(5)}`,
            `This minute:      ${String(state.eventsThisMinute).padStart(5)}`,
            `Avg interval:     ${String(avgInterval()).padStart(5)}`,
            `Uptime:           ${uptime()}`,
        ].join('\n')
    );

    // Connection
    const warningMs = 30_000;
    const stale = lastEventAt && (Date.now() - lastEventAt) > warningMs && state.status === 'connected';
    const warning = stale ? '  {yellow-fg}⚠ no events for >30s, connection may be stale{/yellow-fg}' : '';
    connBox.setContent(`${statusDot()}    ${streamUrl}${warning}`);

    // History
    const lines = [...state.history].reverse().map(({ ts, type, message }) => {
        return `{#666666-fg}${ts}{/#666666-fg}  ${badge(type)}  ${message}`;
    });
    historyBox.setContent(lines.join('\n'));

    screen.render();
}

// --- SSE ---
let source;

function connect() {
    if (source) {
        try { source.close(); } catch {}
    }

    state.status = 'connecting';
    logEvent('CONN', `GET ${streamUrl}`);
    render();

    source = new EventSource(streamUrl);

    source.addEventListener('counter-update', (event) => {
        let newValue;
        try {
            newValue = JSON.parse(event.data).value;
        } catch {
            logEvent('ERR', 'JSON parse error');
            render();
            return;
        }

        const delta = state.currentValue !== null ? newValue - state.currentValue : null;
        const deltaStr = delta !== null
            ? (delta >= 0
                ? `{green-fg}(+${delta}){/green-fg}`
                : `{red-fg}(${delta}){/red-fg}`)
            : '';

        state.previousValue = state.currentValue;
        state.currentValue = newValue;
        state.eventsTotal++;
        state.eventsThisMinute++;

        const now = Date.now();
        lastEventAt = now;
        state.intervals.push(now);
        if (state.intervals.length > 20) state.intervals.shift();

        logEvent('PUSH', `counter-update → ${newValue}  ${deltaStr}`);
        render();
    });

    source.onopen = () => {
        state.status = 'connected';
        state.connectedAt = Date.now();
        logEvent('CONN', 'SSE stream established');
        render();
    };

    source.onerror = () => {
        state.status = state.status === 'connected' ? 'reconnecting' : 'connecting';
        logEvent('ERR', 'Connection lost, reconnecting...');
        render();
    };
}

// --- Timers ---
setInterval(() => { state.eventsThisMinute = 0; }, 60_000);
setInterval(() => render(), 1_000);

// --- Keys ---
screen.key(['q', 'C-c'], () => {
    if (source) try { source.close(); } catch {}
    process.exit(0);
});

screen.key('r', () => {
    logEvent('CONN', 'Manual reconnect');
    connect();
});

screen.key('c', () => {
    state.history.length = 0;
    render();
});

// --- Start ---
connect();
render();
