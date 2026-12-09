import { supabaseAdmin } from '../config/supabase.js';

const DEFAULT_INTERVAL_MS = 5000;
const STEP_PROGRESS = 0.25;
const MIN_SPEED_KMH = 15;
const MAX_SPEED_KMH = 40;

/**
 * Predefined simulated GPS waypoints around Hubballi–Dharwad for the 3 demo buses.
 * These are demonstration coordinates, not real live transit telemetry.
 */
const BUS_SIMULATION_ROUTES = [
  {
    busId: 1,
    label: 'KA25-001 (Hubballi CBT <-> Dharwad CBT)',
    waypoints: [
      { latitude: 15.347, longitude: 75.137 }, // Hubballi CBT
      { latitude: 15.3645, longitude: 75.1255 }, // Hosur Cross
      { latitude: 15.3742, longitude: 75.1185 }, // Vidyanagar
      { latitude: 15.3835, longitude: 75.1112 }, // Unkal Cross
      { latitude: 15.4025, longitude: 75.089 }, // Navanagar
      { latitude: 15.4195, longitude: 75.064 }, // Rayapur
      { latitude: 15.437, longitude: 75.039 }, // Sattur / SDM
      { latitude: 15.4589, longitude: 75.0078 }, // Dharwad CBT
    ],
  },
  {
    busId: 2,
    label: 'KA25-002 (Hubballi CBT <-> Navanagar)',
    waypoints: [
      { latitude: 15.3647, longitude: 75.1239 }, // Hubballi CBT / Hosur
      { latitude: 15.3698, longitude: 75.1212 }, // KIMS / Vidyanagar
      { latitude: 15.3765, longitude: 75.116 }, // Tolankere
      { latitude: 15.3845, longitude: 75.1105 }, // Unkal Lake
      { latitude: 15.394, longitude: 75.0995 }, // APMC / Amargol
      { latitude: 15.4025, longitude: 75.089 }, // Navanagar
    ],
  },
  {
    busId: 3,
    label: 'KA25-003 (Dharwad CBT <-> Unkal)',
    waypoints: [
      { latitude: 15.4589, longitude: 75.0078 }, // Dharwad CBT
      { latitude: 15.4545, longitude: 75.0125 }, // Jubilee Circle
      { latitude: 15.447, longitude: 75.0235 }, // Court Circle
      { latitude: 15.4355, longitude: 75.0415 }, // Sattur
      { latitude: 15.4185, longitude: 75.066 }, // Rayapur
      { latitude: 15.4015, longitude: 75.09 }, // Navanagar
      { latitude: 15.3835, longitude: 75.1112 }, // Unkal Cross
    ],
  },
];

const busStates = BUS_SIMULATION_ROUTES.map((route, idx) => ({
  ...route,
  segmentIndex: 0,
  direction: 1, // 1 = forward, -1 = reverse (ping-pong so buses never jump)
  progress: 0,
  speed: 22 + idx * 5,
}));

let simulationTimer = null;
let isTickRunning = false;

function getSimulationIntervalMs() {
  const parsed = Number(process.env.SIMULATION_INTERVAL_MS);
  return Number.isFinite(parsed) && parsed >= 1000 ? parsed : DEFAULT_INTERVAL_MS;
}

function interpolate(start, end, t) {
  return Number((start + (end - start) * t).toFixed(6));
}

function nextDemoSpeed(currentSpeed) {
  const delta = Math.round((Math.random() * 6 - 3) * 10) / 10;
  const clamped = Math.min(MAX_SPEED_KMH, Math.max(MIN_SPEED_KMH, currentSpeed + delta));
  return Math.round(clamped * 10) / 10;
}

/**
 * Advances one bus smoothly along its waypoint sequence and returns the new GPS payload.
 */
function advanceBusState(state) {
  const fromIdx = state.segmentIndex;
  const toIdx = fromIdx + state.direction;
  const from = state.waypoints[fromIdx];
  const to = state.waypoints[toIdx];

  const latitude = interpolate(from.latitude, to.latitude, state.progress);
  const longitude = interpolate(from.longitude, to.longitude, state.progress);
  state.speed = nextDemoSpeed(state.speed);

  state.progress += STEP_PROGRESS;
  if (state.progress >= 1) {
    state.progress = 0;
    state.segmentIndex = toIdx;

    if (state.segmentIndex >= state.waypoints.length - 1) {
      state.direction = -1;
    } else if (state.segmentIndex <= 0) {
      state.direction = 1;
    }
  }

  return {
    bus_id: state.busId,
    latitude,
    longitude,
    speed: state.speed,
    recorded_at: new Date().toISOString(),
  };
}

/**
 * Executes a single simulation tick and inserts updated positions into bus_positions.
 */
async function runSimulationTick() {
  if (isTickRunning) {
    return;
  }

  if (!supabaseAdmin) {
    console.warn('[simulation] Skipping tick: SUPABASE_SECRET_KEY is not configured.');
    return;
  }

  isTickRunning = true;
  try {
    const positions = busStates.map((state) => advanceBusState(state));

    const { error } = await supabaseAdmin.from('bus_positions').insert(positions);

    if (error) {
      console.error(
        `[simulation] Failed to insert bus_positions: message=${error.message || 'none'}, code=${error.code || 'none'}, details=${error.details || 'none'}, hint=${error.hint || 'none'}`
      );
      return;
    }

    const summary = positions
      .map((p) => `bus#${p.bus_id}(${p.latitude},${p.longitude} @ ${p.speed}km/h)`)
      .join(', ');
    console.log(`[simulation] Updated simulated GPS positions: ${summary}`);
  } catch (err) {
    console.error(
      `[simulation] Unexpected error during tick: ${
        err instanceof Error ? err.message : 'Unknown error'
      }`
    );
  } finally {
    isTickRunning = false;
  }
}

/**
 * Starts the periodic GPS simulation if it is not already running.
 */
export function startSimulation() {
  if (simulationTimer !== null) {
    console.log('[simulation] Simulation timer is already running; skipping duplicate start.');
    return;
  }

  if (!supabaseAdmin) {
    console.warn(
      '[simulation] Cannot start simulation: SUPABASE_URL or SUPABASE_SECRET_KEY is missing.'
    );
    return;
  }

  const intervalMs = getSimulationIntervalMs();
  console.log(`[simulation] Starting simulated GPS updates every ${intervalMs}ms for ${busStates.length} buses.`);

  // Run an initial tick immediately, then repeat on the configured interval.
  runSimulationTick();
  simulationTimer = setInterval(runSimulationTick, intervalMs);
}

/**
 * Stops the periodic GPS simulation timer.
 */
export function stopSimulation() {
  if (simulationTimer !== null) {
    clearInterval(simulationTimer);
    simulationTimer = null;
    console.log('[simulation] Simulation timer stopped.');
  }
}
