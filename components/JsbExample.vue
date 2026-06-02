<script setup lang="ts">
import { ref, computed } from "vue";

// A reusable, runnable JSB Query example.
// It shows the same query two ways — a `curl` tab and a `js` tab (the JavaScript
// SDK's query helpers) — both auto-derived from one source (the `query` + `extra`
// props). The Run button is shared: it does the same HTTP request and shows the
// same JSON, since the SDK ultimately makes that same call. More language tabs
// (Go, Python) can slot in the same way later.
const props = withDefaults(
  defineProps<{
    doc: string; // path after /f/, e.g. "jsonbank/tests/countries.json"
    query: string; // the jsb query, e.g. "get-countries,map-name,slice-0-3"
    extra?: string; // raw params for var()/raw()/json(), e.g. 'match={"currency":"EUR"}'
  }>(),
  { extra: "" }
);

const API = "https://api.jsonbank.io/f/";

// The 32 filters the query server accepts — used to decide if a `js` tab makes
// sense (e.g. the "unknown filter" error example stays curl-only).
const MODIFIERS = new Set([
  "chunk", "first", "last", "nth", "reverse", "slice", "take", "takeRight",
  "mapPick", "mapOmit", "get", "at", "has", "keys", "values", "omit", "pick",
  "castArray", "isArray", "find", "findLast", "filter", "size", "every",
  "orderBy", "sortBy", "reject", "shuffle", "map", "max", "min", "sum",
]);

function extraPairs(): [string, string][] {
  const out: [string, string][] = [];
  if (!props.extra) return out;
  for (const pair of props.extra.split("&")) {
    if (!pair) continue;
    const i = pair.indexOf("=");
    out.push(i === -1 ? [pair, ""] : [pair.slice(0, i), pair.slice(i + 1)]);
  }
  return out;
}

const extraMap = computed(() => {
  const m: Record<string, string> = {};
  for (const [k, v] of extraPairs()) m[k] = v;
  return m;
});

// ---- curl tab ----
// The real URL we fetch (URLSearchParams encodes everything safely).
const fetchUrl = computed(() => {
  const url = new URL(API + props.doc);
  url.searchParams.set("query", props.query);
  for (const [k, v] of extraPairs()) url.searchParams.set(k, v);
  return url.toString();
});

// A readable curl command. Single-quoted so JSON args (with ") stay shell-safe.
const curl = computed(() => {
  const qs = `query=${props.query}` + (props.extra ? `&${props.extra}` : "");
  return `curl '${API}${props.doc}?${qs}'`;
});

// ---- js tab (auto-derived from the same query) ----
function jsArg(arg: string): string {
  const m = arg.match(/^(var|raw|json)\((.+)\)$/);
  if (m) {
    const type = m[1];
    const val = extraMap.value[m[2]] ?? "";
    if (type === "var") return `$var(${JSON.stringify(val)})`;
    if (type === "raw") return `$raw(${JSON.stringify(val)})`;
    return `$json(${val})`; // json: the param value is JSON text → valid JS literal
  }
  if (/^-?\d+$/.test(arg)) return arg; // number
  return JSON.stringify(arg); // quoted string
}

const hasJs = computed(() =>
  props.query
    .split(",")
    .filter(Boolean)
    .every((f) => MODIFIERS.has(f.split("-")[0]))
);

const jsCode = computed(() => {
  const filters = props.query.split(",").filter(Boolean);
  const used = new Set<string>();
  const calls = filters.map((f) => {
    const parts = f.split("-");
    used.add(parts[0]);
    return `${parts[0]}(${parts.slice(1).map(jsArg).join(", ")})`;
  });
  const destruct = `const { ${[...used].join(", ")} } = jsb_query_filters();`;
  // getContent accepts a single JSBQuery or an array — only use the array when chaining.
  const arg =
    calls.length === 1
      ? calls[0]
      : `[\n${calls.map((c) => `  ${c}`).join(",\n")}\n]`;
  return `${destruct}\n\nawait jsb.getContent(${JSON.stringify(props.doc)}, ${arg});`;
});

const tab = ref<"curl" | "js">("curl");

// ---- shared run ----
type State = "idle" | "loading" | "done" | "error";
const state = ref<State>("idle");
const status = ref<number | null>(null);
const result = ref<string>("");

async function run() {
  state.value = "loading";
  result.value = "";
  status.value = null;
  try {
    const res = await fetch(fetchUrl.value);
    status.value = res.status;
    const data = await res.json();
    result.value = JSON.stringify(data, null, 2);
    state.value = res.ok ? "done" : "error";
  } catch (e: any) {
    result.value = String((e && e.message) || e);
    state.value = "error";
  }
}
</script>

<template>
  <div class="jsb-example">
    <div class="jsb-tabs">
      <button class="jsb-tab" :class="{ active: tab === 'curl' }" @click="tab = 'curl'">
        curl
      </button>
      <button v-if="hasJs" class="jsb-tab" :class="{ active: tab === 'js' }" @click="tab = 'js'">
        js
      </button>
    </div>

    <pre v-if="tab === 'js' && hasJs" class="jsb-code"><code>{{ jsCode }}</code></pre>
    <pre v-else class="jsb-code"><code>{{ curl }}</code></pre>

    <div class="jsb-actions">
      <button class="jsb-run" :disabled="state === 'loading'" @click="run">
        {{ state === "loading" ? "Running…" : "▸ Run" }}
      </button>
      <span v-if="status !== null" class="jsb-status" :class="state">{{ status }}</span>
    </div>

    <pre v-if="result" class="jsb-result" :class="{ err: state === 'error' }"><code>{{ result }}</code></pre>
  </div>
</template>

<style scoped>
.jsb-example {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  margin: 16px 0;
  background: var(--vp-c-bg-soft);
}
.jsb-tabs {
  display: flex;
  gap: 6px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.jsb-tab {
  padding: 2px 10px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 13px;
  cursor: pointer;
}
.jsb-tab:hover {
  color: var(--vp-c-text-1);
}
.jsb-tab.active {
  color: var(--vp-c-text-1);
  background: var(--vp-c-default-soft);
  font-weight: 600;
}
.jsb-code {
  margin: 0;
  padding: 12px 16px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.5;
}
.jsb-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-top: 1px solid var(--vp-c-divider);
}
.jsb-run {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  border: none;
  border-radius: 6px;
  padding: 5px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.jsb-run:disabled {
  opacity: 0.6;
  cursor: default;
}
.jsb-status {
  font-size: 12px;
  font-weight: 600;
}
.jsb-status.done {
  color: var(--vp-c-green-1);
}
.jsb-status.error {
  color: var(--vp-c-red-1);
}
.jsb-result {
  margin: 0;
  padding: 12px 16px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.5;
}
.jsb-result.err {
  color: var(--vp-c-red-1);
}
</style>
