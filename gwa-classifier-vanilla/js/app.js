import { CATEGORIES, DEFAULT_INPUTS, clamp, demoPredictLowProbability, formatMins, roundToStep } from "./model.js";
import { apiPredict } from "./api.js";

const els = {
  sliders: document.getElementById("sliders"),
  studentName: document.getElementById("studentName"),
  useApi: document.getElementById("useApi"),
  apiUrl: document.getElementById("apiUrl"),
  runApiBtn: document.getElementById("runApiBtn"),
  apiMsg: document.getElementById("apiMsg"),
  totalMinutes: document.getElementById("totalMinutes"),
  predLabel: document.getElementById("predLabel"),
  predPLow: document.getElementById("predPLow"),
  predSource: document.getElementById("predSource"),
  exportJson: document.getElementById("exportJson"),
  exampleBtn: document.getElementById("exampleBtn"),
  resetBtn: document.getElementById("resetBtn"),
  copyBtn: document.getElementById("copyBtn"),
  chartCanvas: document.getElementById("usageChart"),
};

/** @type {{ studentName: string, inputs: any, useApi: boolean, apiUrl: string, apiStatus: any }} */
const state = {
  studentName: "",
  inputs: { ...DEFAULT_INPUTS },
  useApi: false,
  apiUrl: "http://localhost:8000/predict",
  apiStatus: { kind: "idle" },
};

// -------------------------
// UI construction
// -------------------------
function buildSliders() {
  els.sliders.innerHTML = "";

  for (const c of CATEGORIES) {
    const wrap = document.createElement("div");
    wrap.className = "range-wrap";

    const top = document.createElement("div");
    top.className = "range-top";

    const label = document.createElement("label");
    label.textContent = c.label;
    label.htmlFor = `slider-${c.key}`;

    const value = document.createElement("span");
    value.id = `value-${c.key}`;
    value.className = "muted";

    top.appendChild(label);
    top.appendChild(value);

    const input = document.createElement("input");
    input.id = `slider-${c.key}`;
    input.className = "range";
    input.type = "range";
    input.min = "0";
    input.max = "900";
    input.step = "5";
    input.value = String(state.inputs[c.key]);

    input.addEventListener("input", () => {
      const v = roundToStep(Number(input.value || 0), 5);
      state.inputs[c.key] = clamp(v, 0, 900);

      // Avoid stale predictions in API mode: force re-run.
      if (state.useApi) state.apiStatus = { kind: "idle" };

      render();
    });

    const hint = document.createElement("div");
    hint.className = "range-hint";
    hint.textContent = "0–900 minutes (set based on your chosen period)";

    wrap.appendChild(top);
    wrap.appendChild(input);
    wrap.appendChild(hint);

    els.sliders.appendChild(wrap);
  }
}

// -------------------------
// Chart
// -------------------------
/** @type {any} */
let chart;

function initChart() {
  const labels = CATEGORIES.map((c) => c.label);
  const data = CATEGORIES.map((c) => state.inputs[c.key]);

  chart = new Chart(els.chartCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Minutes",
          data,
          borderWidth: 1,
          borderRadius: 10,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.y} minutes`,
          },
        },
      },
      scales: {
        x: {
          ticks: { maxRotation: 18, minRotation: 18 },
          grid: { display: false },
        },
        y: {
          ticks: { precision: 0 },
        },
      },
    },
  });
}

function updateChart() {
  if (!chart) return;
  chart.data.datasets[0].data = CATEGORIES.map((c) => state.inputs[c.key]);
  chart.update();
}

// -------------------------
// Rendering
// -------------------------
function computeTotalMinutes() {
  return Object.values(state.inputs).reduce((a, b) => a + Number(b || 0), 0);
}

function getActivePrediction() {
  const demo = demoPredictLowProbability(state.inputs);
  const labelDemo = demo.pLow >= 0.5 ? "LOW" : "HIGH";

  if (!state.useApi) {
    return { source: "DEMO", pLow: demo.pLow, label: labelDemo, model: null };
  }

  if (state.apiStatus.kind === "ok") {
    return {
      source: "API",
      pLow: state.apiStatus.pLow,
      label: state.apiStatus.label,
      model: state.apiStatus.model ?? null,
    };
  }

  // If API mode is on but no successful result yet, show demo as fallback.
  return { source: "API (pending)", pLow: demo.pLow, label: labelDemo, model: null };
}

function render() {
  // Inputs
  els.studentName.value = state.studentName;
  els.useApi.checked = state.useApi;
  els.apiUrl.value = state.apiUrl;
  els.apiUrl.disabled = !state.useApi;
  els.runApiBtn.disabled = !state.useApi || state.apiStatus.kind === "loading";

  // Slider value labels
  for (const c of CATEGORIES) {
    const valueEl = document.getElementById(`value-${c.key}`);
    if (valueEl) valueEl.textContent = formatMins(state.inputs[c.key]);

    const inputEl = document.getElementById(`slider-${c.key}`);
    if (inputEl && String(inputEl.value) !== String(state.inputs[c.key])) {
      inputEl.value = String(state.inputs[c.key]);
    }
  }

  // Total + chart
  const totalMinutes = computeTotalMinutes();
  els.totalMinutes.textContent = formatMins(totalMinutes);
  updateChart();

  // API status message
  els.apiMsg.className = "muted";
  if (!state.useApi) {
    els.apiMsg.textContent = "";
  } else if (state.apiStatus.kind === "loading") {
    els.apiMsg.textContent = "Predicting…";
  } else if (state.apiStatus.kind === "error") {
    els.apiMsg.textContent = state.apiStatus.message;
    els.apiMsg.className = "muted error";
  } else if (state.apiStatus.kind === "ok") {
    els.apiMsg.textContent = `OK${state.apiStatus.model ? ` · ${state.apiStatus.model}` : ""}`;
  } else {
    els.apiMsg.textContent = "";
  }

  // Prediction
  const pred = getActivePrediction();
  const labelText = pred.label === "HIGH" ? "High academic performance" : "Low academic performance";
  const pLowPct = (pred.pLow * 100).toFixed(1);

  els.predLabel.textContent = labelText;
  els.predPLow.textContent = `${pLowPct}%`;
  els.predSource.textContent = pred.source;

  // Export JSON
  const exportPayload = {
    studentName: state.studentName ? state.studentName : null,
    inputs_minutes: {
      entertainment: state.inputs.entertainment,
      education_business: state.inputs.educationBusiness,
      games: state.inputs.games,
      health_wellness: state.inputs.healthWellness,
      total: totalMinutes,
    },
    prediction: {
      label: pred.label,
      p_low: Number(pred.pLow.toFixed(4)),
      source: pred.source,
      model: pred.model,
    },
    target_definition: {
      HIGH: "GWA 1.00–1.51",
      LOW: "GWA 1.52–2.03",
    },
    generatedAt: new Date().toISOString(),
  };

  els.exportJson.value = JSON.stringify(exportPayload, null, 2);
}

// -------------------------
// Actions
// -------------------------
els.studentName.addEventListener("input", () => {
  state.studentName = els.studentName.value || "";
  render();
});

els.useApi.addEventListener("change", () => {
  state.useApi = Boolean(els.useApi.checked);
  state.apiStatus = { kind: "idle" };
  render();
});

els.apiUrl.addEventListener("input", () => {
  state.apiUrl = els.apiUrl.value || "";
});

els.resetBtn.addEventListener("click", () => {
  state.studentName = "";
  state.inputs = { ...DEFAULT_INPUTS };
  state.useApi = false;
  state.apiUrl = "http://localhost:8000/predict";
  state.apiStatus = { kind: "idle" };

  buildSliders();
  render();
});

els.exampleBtn.addEventListener("click", () => {
  state.inputs = {
    entertainment: Math.round(Math.random() * 600),
    educationBusiness: Math.round(Math.random() * 300),
    games: Math.round(Math.random() * 360),
    healthWellness: Math.round(Math.random() * 180),
  };
  state.apiStatus = { kind: "idle" };

  buildSliders();
  render();
});

els.runApiBtn.addEventListener("click", async () => {
  if (!state.useApi) return;

  state.apiStatus = { kind: "loading" };
  render();

  try {
    const data = await apiPredict(state.apiUrl, {
      entertainment_mins: state.inputs.entertainment,
      education_business_mins: state.inputs.educationBusiness,
      games_mins: state.inputs.games,
      health_wellness_mins: state.inputs.healthWellness,
    });

    // Basic validation
    const pLow = Number(data?.p_low);
    const label = data?.label === "LOW" ? "LOW" : "HIGH";

    if (!Number.isFinite(pLow) || pLow < 0 || pLow > 1) {
      throw new Error("API response missing valid p_low (expected 0..1). ");
    }

    state.apiStatus = { kind: "ok", pLow, label, model: data?.model };
  } catch (e) {
    state.apiStatus = { kind: "error", message: e?.message || "Unknown error" };
  }

  render();
});

els.copyBtn.addEventListener("click", async () => {
  const text = els.exportJson.value || "";

  try {
    await navigator.clipboard.writeText(text);
    els.copyBtn.textContent = "Copied";
    setTimeout(() => (els.copyBtn.textContent = "Copy JSON"), 900);
  } catch {
    // Fallback
    els.exportJson.focus();
    els.exportJson.select();
    document.execCommand("copy");
    els.copyBtn.textContent = "Copied";
    setTimeout(() => (els.copyBtn.textContent = "Copy JSON"), 900);
  }
});

// -------------------------
// Boot
// -------------------------
buildSliders();
initChart();
render();
