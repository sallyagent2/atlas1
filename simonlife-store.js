const SimonLifeStore = (() => {
  const KEY = "simonlife-mobile-state-v1";
  const LEGACY_CAPSULE_ARCHIVE = [
    { date: "2025-12-07", calories: 2972, bodyweight: 181, laneTotals: { push: 7.5, pull: 7.0, core: 6.8, cardio: 6.0, general: 0 } },
    { date: "2025-12-08", calories: 3152, bodyweight: 182, laneTotals: { push: 7.2, pull: 6.8, core: 6.8, cardio: 5.5, general: 0 } },
    { date: "2025-12-09", calories: null, bodyweight: 182, laneTotals: { push: null, pull: null, core: null, cardio: null, general: 0 } },
    { date: "2025-12-10", calories: null, bodyweight: 181, laneTotals: { push: 8.0, pull: 7.2, core: 7.5, cardio: 6.2, general: 0 } },
    { date: "2025-12-11", calories: null, bodyweight: 182, laneTotals: { push: 8.3, pull: 7.8, core: 6.5, cardio: null, general: 0 } },
    { date: "2025-12-12", calories: 3950, bodyweight: 183, laneTotals: { push: null, pull: 7.5, core: 7.8, cardio: 6.5, general: 0 } },
    { date: "2025-12-13", calories: 4050, bodyweight: 183, laneTotals: { push: 8.6, pull: 7.8, core: 7.9, cardio: null, general: 0 } },
    { date: "2025-12-14", calories: 2600, bodyweight: 183, laneTotals: { push: 8.2, pull: 5.5, core: 7.2, cardio: 5.0, general: 0 } },
    { date: "2025-12-15", calories: null, bodyweight: 183, laneTotals: { push: null, pull: null, core: null, cardio: null, general: 0 } },
    { date: "2025-12-16", calories: null, bodyweight: null, laneTotals: { push: null, pull: null, core: null, cardio: null, general: 0 } },
    { date: "2025-12-17", calories: null, bodyweight: 181, laneTotals: { push: 7.0, pull: 6.8, core: 6.5, cardio: null, general: 0 } },
    { date: "2025-12-18", calories: null, bodyweight: 183, laneTotals: { push: 7.8, pull: 7.5, core: null, cardio: null, general: 0 } },
    { date: "2025-12-19", calories: null, bodyweight: 182, laneTotals: { push: null, pull: 7.2, core: 6.5, cardio: null, general: 0 } },
    { date: "2025-12-20", calories: null, bodyweight: 181, laneTotals: { push: 7.9, pull: null, core: 7.5, cardio: null, general: 0 } }
  ];

  function externalLegacyCapsules() {
    return Array.isArray(window.AtlasLegacyCapsules) ? window.AtlasLegacyCapsules : [];
  }

  const defaults = {
    day: {
      week: "Week 1",
      day: "Day 1",
      date: "Baseline day next week",
      role: "Baseline test day",
      sunday: "Establish rung one",
      capsule: "Not started",
      focus: "Measure true starting point",
      nutrition: "Log actual intake"
    },
    weekTargets: {
      sunday: {
        compression: "8s",
        lean: "25s",
        wall: "35s",
        negatives: "0",
        free: "0",
        longRun: "45m"
      },
      monday: {
        morning: [
          "Bike or elliptical 25 min Zone 2 nasal",
          "Compression 5 x 6s upright",
          "Lean 5 x 15s",
          "Wall hold 5 x 10s at about 10 in chest distance"
        ],
        midday: [
          "Pike push-ups 5 x 6 with 1-2 reps in reserve",
          "Lat pulldown 4 x 8 heavy-quality with no elbow irritation"
        ],
        evening: [
          "Easy run 30 min with nasal breathing as much as possible",
          "Optional 75 lb DB floor press 5 x 5 if not fatigued"
        ]
      }
    },
    exerciseDefinitions: {
      compression: {
        label: "Compression",
        short: "Seated upright leg-lift hold",
        detail: "Sit tall with hands on parallettes, yoga blocks, or floor support beside the hips. Lock the knees, point the toes, and lift both straight legs in front without collapsing the chest. Record your best clean hold in seconds."
      },
      lean: {
        label: "Lean",
        short: "Planche lean hold",
        detail: "On planchettes or stable bars, lock the elbows, protract the shoulders, and lean the shoulders forward past the hands while keeping body tension. Record the best clean hold in seconds, not a sloppy survival lean."
      },
      pikePushUps: {
        label: "Pike Push-Ups",
        short: "Strict overhead pressing pattern",
        detail: "Hips high, torso angled down, head travels toward the hands, and each rep is controlled from lockout to the bottom and back up. Record the best clean max set."
      },
      ohp: {
        label: "OHP",
        short: "Overhead press benchmark",
        detail: "Standing strict overhead press with no leg drive. Record the load used and the clean max set completed at that load."
      },
      wallHold: {
        label: "Wall Hold",
        short: "Chest-to-wall handstand hold",
        detail: "Face the wall, hands planted, body stacked, and hold the position with a measured chest-to-wall distance. Record the best clean hold in seconds and note the distance if relevant."
      },
      negatives: {
        label: "Controlled Negatives",
        short: "Handstand negative count",
        detail: "Lower under control from the supported handstand pattern according to the agreed descent rule. Count only reps that stay slow, organized, and technically acceptable."
      },
      freestanding: {
        label: "Freestanding Hold",
        short: "Freestanding handstand time",
        detail: "Only count clean freestanding hold time. If the movement is not unlocked yet, record zero and move on."
      },
      runTolerance: {
        label: "Run Tolerance",
        short: "Baseline run benchmark",
        detail: "Record the aerobic test in minutes and seconds, or distance with enough detail to compare later. Include treadmill speed, incline, or bike/elliptical resistance if that was the modality."
      }
    },
    exerciseProfiles: {
      bike_elliptical: {
        name: "Bike or elliptical",
        kind: "cardio_machine",
        detail: "Use this for bike, elliptical, or similar machine work where the key variables are time, resistance, incline, and whether the machine was on a random program.",
        fields: [
          { key: "machine", label: "Machine", placeholder: "bike or elliptical" },
          { key: "time", label: "Time", placeholder: "25 min" },
          { key: "resistance", label: "Resistance", placeholder: "level 12" },
          { key: "incline", label: "Incline", placeholder: "level 5 or n/a" },
          { key: "random", label: "Random program", placeholder: "yes / no / random hills" },
          { key: "peaks", label: "Peak notes", placeholder: "hit 24, stayed near 20" }
        ]
      },
      easy_run: {
        name: "Run or treadmill",
        kind: "cardio_run",
        detail: "Use this for treadmill or run work. Capture speed, incline or gradient, time, distance, and whether breathing stayed nasal.",
        fields: [
          { key: "surface", label: "Run type", placeholder: "treadmill or outdoor" },
          { key: "time", label: "Time", placeholder: "30 min" },
          { key: "speed", label: "Speed", placeholder: "4.8 mph or 7.8 kph" },
          { key: "incline", label: "Incline / gradient", placeholder: "2.0 or rolling hills" },
          { key: "distance", label: "Distance", placeholder: "3.0 km" },
          { key: "breathing", label: "Breathing", placeholder: "nasal mostly" }
        ]
      },
      compression: {
        name: "Compression",
        kind: "hold_skill",
        detail: "Capture total sets, target hold, and best clean hold. Use notes for quality, leg lock, or form drift.",
        fields: [
          { key: "sets", label: "Sets", placeholder: "5" },
          { key: "target", label: "Target", placeholder: "6s" },
          { key: "best", label: "Best hold", placeholder: "8s" },
          { key: "quality", label: "Quality", placeholder: "clean / shaky / partial" }
        ]
      },
      lean: {
        name: "Lean",
        kind: "hold_skill",
        detail: "Capture sets, target hold, best hold, and how far forward the lean really was.",
        fields: [
          { key: "sets", label: "Sets", placeholder: "5" },
          { key: "target", label: "Target", placeholder: "15s" },
          { key: "best", label: "Best hold", placeholder: "17s" },
          { key: "quality", label: "Lean quality", placeholder: "strong / survival / shallow" }
        ]
      },
      wall_hold: {
        name: "Wall hold",
        kind: "hold_skill",
        detail: "Capture hold time, stack quality, and chest-to-wall distance if relevant.",
        fields: [
          { key: "sets", label: "Sets", placeholder: "5" },
          { key: "target", label: "Target", placeholder: "10s" },
          { key: "best", label: "Best hold", placeholder: "12s" },
          { key: "distance", label: "Distance", placeholder: "10 in" }
        ]
      },
      pike_pushups: {
        name: "Pike push-ups",
        kind: "set_strength",
        detail: "Pick the push-up variation and log either set count plus rep pattern, or enter each set individually in notes if the pattern moved around.",
        fields: [
          { key: "variation", label: "Variation", placeholder: "pike / deficit / feet-elevated" },
          { key: "sets", label: "Sets", placeholder: "5" },
          { key: "repPattern", label: "Rep pattern", placeholder: "10, 8, 7, 6" },
          { key: "rir", label: "Reps in reserve", placeholder: "1-2 RIR" }
        ]
      },
      lat_pulldown: {
        name: "Lat pulldown",
        kind: "set_strength",
        detail: "Capture actual load, sets, rep pattern, and elbow quality.",
        fields: [
          { key: "load", label: "Load", placeholder: "120 lb" },
          { key: "sets", label: "Sets", placeholder: "4" },
          { key: "repPattern", label: "Rep pattern", placeholder: "8, 8, 7, 6" },
          { key: "quality", label: "Joint quality", placeholder: "no elbow irritation" }
        ]
      },
      db_floor_press: {
        name: "DB floor press",
        kind: "set_strength",
        detail: "Use this for dumbbell pressing or similar dumbbell work where you want actual load, sets, and rep pattern.",
        fields: [
          { key: "load", label: "Load", placeholder: "75 lb" },
          { key: "sets", label: "Sets", placeholder: "5" },
          { key: "repPattern", label: "Rep pattern", placeholder: "5, 5, 5, 5, 5" },
          { key: "quality", label: "Quality", placeholder: "strong / fatigued / optional" }
        ]
      }
    },
    sundayDescriptions: {
      compression: "The next Sunday compression hold target. Enter the best clean hold in seconds after the test.",
      lean: "The next Sunday planche lean target. Enter the best clean hold in seconds.",
      wall: "The next Sunday chest-to-wall hold target. Enter the hold in seconds and note distance if needed.",
      negatives: "The next Sunday controlled negative count. Only reps that meet the descent rule count.",
      free: "The next Sunday freestanding handstand target. If not unlocked yet, zero is still a valid honest score.",
      longRun: "The next Sunday run tolerance target. Record minutes and seconds, or enough cardio detail to compare cleanly."
    },
    dayBlocks: {
      morning: [
        {
          exercise: "Bike or elliptical",
          profile: "bike_elliptical",
          target: "25 minutes",
          load: "Zone 2 nasal",
          logHint: "minutes, resistance, pace peaks, or notes on nasal-only breathing"
        },
        {
          exercise: "Compression",
          profile: "compression",
          target: "5 x 6s",
          load: "Bodyweight",
          logHint: "sets completed, best hold, quality of lift"
        },
        {
          exercise: "Lean",
          profile: "lean",
          target: "5 x 15s",
          load: "Bodyweight",
          logHint: "sets completed, best hold, shoulder quality"
        },
        {
          exercise: "Wall hold",
          profile: "wall_hold",
          target: "5 x 10s",
          load: "About 10 in chest distance",
          logHint: "best hold, distance, stack quality"
        }
      ],
      midday: [
        {
          exercise: "Pike push-ups",
          profile: "pike_pushups",
          target: "5 x 6",
          load: "Bodyweight, 1-2 reps in reserve",
          logHint: "sets, reps achieved, any deficit or variation used"
        },
        {
          exercise: "Lat pulldown",
          profile: "lat_pulldown",
          target: "4 x 8",
          load: "Heavy-quality",
          logHint: "actual load, sets, reps, elbow status"
        }
      ],
      evening: [
        {
          exercise: "Easy run",
          profile: "easy_run",
          target: "30 minutes",
          load: "Nasal as much as possible",
          logHint: "minutes, speed, incline, gradient, distance, or bike resistance if substituted"
        },
        {
          exercise: "DB floor press",
          profile: "db_floor_press",
          target: "5 x 5 optional",
          load: "75 lb",
          logHint: "actual dumbbell load, sets, reps, fatigue notes"
        }
      ]
    },
    baseline: {
      compression: "",
      lean: "",
      pikePushUps: "",
      ohp: "",
      wallHold: "",
      negatives: "",
      freestanding: "",
      runTolerance: ""
    },
    baselineComplete: false,
    estimatedBaseline: {
      source: "Recent capsules W6-W8",
      bodyweight: "191 lb",
      push: "Planchette push-ups: 16 strict, plus dense repeat volume",
      core: "Planchette plank: 2:14 strict; weighted sit-ups: 67-108 reps @ 27 lb",
      pull: "Lat pulldown / row work preserved at high density",
      cardio: "First structured treadmill exposure active; 3 km baseline staged",
      note: "This is a guesstimate start point, not the official baseline test."
    },
    food: [],
    training: [],
    notes: [],
    bodyweight: "",
    sleepHours: "",
    sleepQuality: "",
    joints: "",
    supplements: "",
    capsuleClosed: false,
    capsules: []
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(defaults);
      const parsed = JSON.parse(raw);
      return {
        ...clone(defaults),
        ...parsed,
        day: { ...clone(defaults).day, ...(parsed.day || {}) },
        weekTargets: {
          ...clone(defaults).weekTargets,
          ...(parsed.weekTargets || {}),
          sunday: {
            ...clone(defaults).weekTargets.sunday,
            ...((parsed.weekTargets || {}).sunday || {})
          },
          monday: {
            ...clone(defaults).weekTargets.monday,
            ...((parsed.weekTargets || {}).monday || {})
          }
        },
        baseline: { ...clone(defaults).baseline, ...(parsed.baseline || {}) }
      };
    } catch {
      return clone(defaults);
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function numericBodyweight(value) {
    const parsed = parseFloat(String(value || "").replace(/[^0-9.]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }

  function round1(value) {
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function extractNumbers(value) {
    return String(value || "")
      .match(/-?\d+(?:\.\d+)?/g)?.map(Number).filter((item) => Number.isFinite(item)) || [];
  }

  function parseFieldNumber(value) {
    const nums = extractNumbers(value);
    return nums.length ? nums[0] : null;
  }

  function parseAverage(value) {
    const nums = extractNumbers(value);
    if (!nums.length) return null;
    return nums.reduce((sum, item) => sum + item, 0) / nums.length;
  }

  function parseMaximum(value) {
    const nums = extractNumbers(value);
    if (!nums.length) return null;
    return Math.max(...nums);
  }

  function parseMinutes(value) {
    const text = String(value || "").trim().toLowerCase();
    if (!text) return null;
    const mmss = text.match(/(\d+)\s*:\s*(\d{1,2})/);
    if (mmss) {
      return Number(mmss[1]) + Number(mmss[2]) / 60;
    }
    if (text.includes("hour")) {
      const nums = extractNumbers(text);
      if (!nums.length) return null;
      return nums[0] * 60;
    }
    const nums = extractNumbers(text);
    return nums.length ? nums[0] : null;
  }

  function parseDateKey(value, fallback = null) {
    const raw = String(value || fallback || "").trim();
    if (!raw) return null;
    const direct = raw.match(/\d{4}-\d{2}-\d{2}/);
    if (direct) return direct[0];
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toISOString().slice(0, 10);
  }

  function laneForProfile(profile) {
    if (["pike_pushups", "db_floor_press"].includes(profile)) return "push";
    if (["lat_pulldown"].includes(profile)) return "pull";
    if (["compression", "lean", "wall_hold"].includes(profile)) return "core";
    if (["bike_elliptical", "easy_run"].includes(profile)) return "cardio";
    return "general";
  }

  function slugify(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function inferTagsFromFood(entry) {
    const text = String(entry || "").toLowerCase();
    const tags = [];
    [
      "granola",
      "yogurt",
      "milk",
      "strip loin",
      "eggs",
      "protein shake",
      "sardines",
      "banana",
      "berries",
      "rice",
      "salmon",
      "mackerel",
      "roast beef",
      "chicken"
    ].forEach((tag) => {
      if (text.includes(tag)) tags.push(tag);
    });
    if (/(oz|ounce)/.test(text)) tags.push("measured");
    if (!tags.length) tags.push("unclassified");
    return [...new Set(tags)];
  }

  function parseFoodAmounts(entry) {
    const text = String(entry || "").toLowerCase();
    const amounts = {};
    const ounces = text.match(/(\d+(?:\.\d+)?)\s*(?:oz|ounce|ounces)\b/);
    const cups = text.match(/(\d+(?:\.\d+)?)\s*(?:cup|cups)\b/);
    const tbsp = text.match(/(\d+(?:\.\d+)?)\s*(?:tbsp|tablespoon|tablespoons)\b/);
    const cans = text.match(/(\d+(?:\.\d+)?)\s*(?:can|cans)\b/);
    const count = text.match(/(\d+(?:\.\d+)?)\s*(?:egg|eggs|square|squares)\b/);
    if (ounces) amounts.ounces = Number(ounces[1]);
    if (cups) amounts.cups = Number(cups[1]);
    if (tbsp) amounts.tablespoons = Number(tbsp[1]);
    if (cans) amounts.cans = Number(cans[1]);
    if (count) amounts.count = Number(count[1]);
    return amounts;
  }

  function normalizeFoodEntry(item) {
    if (!item) return null;
    const rawText = item.raw_text || item.entry || "";
    return {
      time: item.time || null,
      raw_text: rawText,
      tags: item.tags || inferTagsFromFood(rawText),
      parsed_amounts: item.parsed_amounts || parseFoodAmounts(rawText),
      notes: item.notes ?? null
    };
  }

  function normalizeTrainingEntry(entry) {
    if (!entry) return null;
    const profile = entry.profile || slugify(entry.exercise);
    const details = entry.details || {
      load: entry.load || null,
      reps: entry.reps || null,
      notes: entry.notes || null
    };
    const lane = entry.lane || laneForProfile(profile);
    return {
      exercise: entry.exercise || "unknown",
      profile,
      lane,
      details,
      computed_score: scoreTrainingEntry({ profile, details }),
      performed: entry.performed !== false,
      summary: entry.summary || [entry.load, entry.reps].filter(Boolean).join(" / ") || "logged",
      notes: entry.notes || details.notes || null
    };
  }

  function nutritionTotalsFromFood(foodEntries) {
    return {
      calories: null,
      protein_g: null,
      carbs_g: null,
      fat_g: null,
      fiber_g: null,
      hydration_notes: null,
      computation_status: foodEntries.length ? "pending_computation" : "not_logged"
    };
  }

  function benchmarkResultsFromState(state) {
    return {
      compression: state.baseline.compression || "not_logged",
      lean: state.baseline.lean || "not_logged",
      pike_pushups: state.baseline.pikePushUps || "not_logged",
      ohp: state.baseline.ohp || "not_logged",
      wall_hold: state.baseline.wallHold || "not_logged",
      controlled_negatives: state.baseline.negatives || "not_logged",
      freestanding_hold: state.baseline.freestanding || "not_logged",
      run_tolerance: state.baseline.runTolerance || "not_logged"
    };
  }

  function blockEntriesForLabel(state, label) {
    const planned = state.dayBlocks[label] || [];
    const normalized = (state.training || []).map(normalizeTrainingEntry).filter(Boolean);
    const matchingProfiles = new Set(planned.map((entry) => entry.profile));
    return {
      planned_work: planned.map((entry) => ({
        exercise: entry.exercise,
        profile: entry.profile,
        target: entry.target,
        load: entry.load,
        log_hint: entry.logHint
      })),
      completed_entries: normalized.filter((entry) => matchingProfiles.has(entry.profile)),
      block_note: normalized.some((entry) => matchingProfiles.has(entry.profile)) ? "performed" : "not_performed"
    };
  }

  function scoreTrainingEntry(entry) {
    const profile = entry.profile || "";
    const details = entry.details || {};
    const profileKind = defaults.exerciseProfiles[profile]?.kind || "";
    const profileWeights = {
      pike_pushups: 1.1,
      db_floor_press: 1.2,
      lat_pulldown: 1.05,
      compression: 0.9,
      lean: 1.0,
      wall_hold: 0.85,
      bike_elliptical: 0.6,
      easy_run: 0.7
    };
    const weight = profileWeights[profile] || 1;

    if (profileKind === "set_strength") {
      const sets = parseFieldNumber(details.sets) || extractNumbers(details.repPattern).length || 1;
      const reps = parseAverage(details.repPattern) || parseFieldNumber(details.reps) || 5;
      const load = parseFieldNumber(details.load) || 0;
      return round1(sets * reps * (1 + load / 100) * weight);
    }

    if (profileKind === "hold_skill") {
      const sets = parseFieldNumber(details.sets) || 1;
      const best = parseFieldNumber(details.best) || parseFieldNumber(details.target) || 5;
      return round1((sets * best * weight) / 5);
    }

    if (profileKind === "cardio_machine") {
      const time = parseMinutes(details.time) || 20;
      const resistance = Math.max(parseMaximum(details.resistance) || 0, parseMaximum(details.peaks) || 0);
      const incline = parseMaximum(details.incline) || 0;
      const randomBoost = String(details.random || "").trim() ? 0.2 : 0;
      const intensity = 1 + resistance / 25 + incline / 30 + randomBoost;
      return round1(time * intensity * weight);
    }

    if (profileKind === "cardio_run") {
      const time = parseMinutes(details.time) || 20;
      const speed = parseMaximum(details.speed) || 0;
      const incline = parseMaximum(details.incline) || 0;
      const distance = parseMaximum(details.distance) || 0;
      const intensity = 1 + speed / 12 + incline / 15 + distance / 10;
      return round1(time * intensity * weight);
    }

    return round1(weight);
  }

  function buildCapsule(state) {
    const laneTotals = { push: 0, pull: 0, core: 0, cardio: 0, general: 0 };
    state.training.forEach((entry) => {
      const normalized = normalizeTrainingEntry(entry);
      const lane = normalized.lane;
      laneTotals[lane] += normalized.computed_score;
    });

    return {
      id: `${state.day.week}-${state.day.day}-${state.day.date}`,
      week: state.day.week,
      day: state.day.day,
      date: state.day.date,
      role: state.day.role,
      capsuleStatus: "Closed",
      bodyweight: state.bodyweight || "",
      bodyweightValue: numericBodyweight(state.bodyweight),
      sleepHours: state.sleepHours || "",
      sleepQuality: state.sleepQuality || "",
      joints: state.joints || "",
      supplements: state.supplements || "",
      food: clone(state.food),
      training: clone(state.training),
      baseline: clone(state.baseline),
      baselineComplete: !!state.baselineComplete,
      laneTotals,
      caloriesValue: null,
      foodCount: state.food.length,
      trainingCount: state.training.length,
      closedAt: new Date().toISOString()
    };
  }

  function buildImmutableCapsule(state) {
    const nowIso = new Date().toISOString();
    const dateKey = parseDateKey(state.day.date, nowIso) || nowIso.slice(0, 10);
    const weekNum = parseFieldNumber(state.day.week) || 1;
    const dayNum = parseFieldNumber(state.day.day) || 1;
    const normalizedFood = (state.food || []).map(normalizeFoodEntry).filter(Boolean);
    const normalizedTraining = (state.training || []).map(normalizeTrainingEntry).filter(Boolean);
    const laneTotals = normalizedTraining.reduce((totals, entry) => {
      totals[entry.lane] += entry.computed_score;
      return totals;
    }, { push: 0, pull: 0, core: 0, cardio: 0, general: 0 });
    const nutritionTotals = nutritionTotalsFromFood(normalizedFood);
    const bodyweightValue = numericBodyweight(state.bodyweight);
    const metricsComputed = normalizedTraining.length > 0;

    return {
      capsule_id: `atlas-${dateKey}-week${weekNum}-day${dayNum}`,
      capsule_version: "atlas_capsule_v1",
      system_name: "atlas",
      week: weekNum,
      day: dayNum,
      date: dateKey,
      day_name: new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-CA", { weekday: "long" }),
      day_role: String(state.day.role || "").toLowerCase(),
      capsule_status: "closed",
      opened_at: state.openedAt || nowIso,
      closed_at: nowIso,
      source: "atlas-mobile",
      baseline_context: {
        baseline_mode: state.baselineComplete ? "baseline_recorded" : "baseline_pending",
        current_rung: state.day.sunday || "not_logged",
        next_sunday_target: clone(state.weekTargets.sunday),
        baseline_scores: benchmarkResultsFromState(state)
      },
      goal_context: {
        primary_goal: "press path and half-marathon line",
        next_sunday_gate: state.day.sunday || "not_logged",
        week_rung_targets: clone(state.weekTargets.sunday),
        training_focus: state.day.focus || "not_logged"
      },
      nutrition_intake: {
        entries: normalizedFood,
        entry_count: normalizedFood.length
      },
      nutrition_totals: nutritionTotals,
      energy_status: {
        bodyweight_lb: bodyweightValue,
        sleep_hours: state.sleepHours || null,
        sleep_quality_1_10: state.sleepQuality || null,
        wake_time: state.wakeTime || null,
        joint_scan: state.joints || "not_logged",
        supplements: state.supplements || "not_logged",
        readiness_note: state.sleepQuality ? "captured" : "not_logged"
      },
      daily_execution_blocks: {
        morning: blockEntriesForLabel(state, "morning"),
        afternoon: blockEntriesForLabel(state, "midday"),
        evening: blockEntriesForLabel(state, "evening")
      },
      metrics: {
        lane_totals: laneTotals,
        benchmark_results: benchmarkResultsFromState(state),
        running_metrics: {
          run_tolerance: state.baseline.runTolerance || "not_logged"
        },
        metric_engine_status: metricsComputed ? "heuristic_live_scoring" : "not_logged"
      },
      nutrition_performance_coupling: {
        fueling_match: normalizedFood.length ? "pending_review" : "not_logged",
        underfueling_risk: normalizedFood.length ? "unknown" : "not_logged",
        performance_effect: "pending_review",
        coupling_note: normalizedFood.length && normalizedTraining.length ? "Both food and training exist for this capsule." : "One or more layers still incomplete."
      },
      system_commentary: {
        what_happened: normalizedTraining.length ? `${normalizedTraining.length} training entries logged.` : "not_logged",
        what_mattered: state.day.focus || "not_logged",
        what_broke: "not_logged",
        what_to_adjust: "pending_review"
      },
      closure_check: {
        all_sections_present: true,
        food_logged: normalizedFood.length > 0,
        training_logged: normalizedTraining.length > 0,
        metrics_computed: metricsComputed,
        sealed_by: "atlas-mobile",
        seal_note: "Closed from Atlas phone flow."
      }
    };
  }

  function buildHistoryRows(state) {
    const rows = [];

    LEGACY_CAPSULE_ARCHIVE.forEach((entry) => {
      const dateKey = parseDateKey(entry.date);
      if (!dateKey) return;
      rows.push({
        id: `legacy-${dateKey}`,
        dateKey,
        source: "legacy",
        caloriesValue: entry.calories ?? null,
        bodyweightValue: entry.bodyweight ?? null,
        laneTotals: {
          push: entry.laneTotals.push ?? null,
          pull: entry.laneTotals.pull ?? null,
          core: entry.laneTotals.core ?? null,
          cardio: entry.laneTotals.cardio ?? null,
          general: entry.laneTotals.general ?? 0
        }
      });
    });

    externalLegacyCapsules().forEach((capsule) => {
      const dateKey = parseDateKey(capsule.date, capsule.closed_at);
      if (!dateKey) return;
      rows.push({
        id: capsule.capsule_id || `legacy-migrated-${dateKey}`,
        dateKey,
        source: "legacy-migrated",
        caloriesValue: capsule.nutrition_totals?.calories ?? null,
        bodyweightValue: capsule.energy_status?.bodyweight_lb ?? null,
        laneTotals: {
          push: capsule.metrics?.lane_totals?.push ?? null,
          pull: capsule.metrics?.lane_totals?.pull ?? null,
          core: capsule.metrics?.lane_totals?.core ?? null,
          cardio: capsule.metrics?.lane_totals?.cardio ?? null,
          general: capsule.metrics?.lane_totals?.general ?? 0
        }
      });
    });

    (state.capsules || []).forEach((entry) => {
      const capsuleSource = entry.immutableCapsule || entry;
      const dateKey = parseDateKey(capsuleSource.date, capsuleSource.closed_at || entry.closedAt);
      if (!dateKey) return;
      rows.push({
        id: entry.id || capsuleSource.capsule_id,
        dateKey,
        source: "atlas",
        caloriesValue: capsuleSource.nutrition_totals?.calories ?? entry.caloriesValue ?? null,
        bodyweightValue: capsuleSource.energy_status?.bodyweight_lb ?? entry.bodyweightValue ?? null,
        laneTotals: {
          push: capsuleSource.metrics?.lane_totals?.push ?? entry.laneTotals?.push ?? null,
          pull: capsuleSource.metrics?.lane_totals?.pull ?? entry.laneTotals?.pull ?? null,
          core: capsuleSource.metrics?.lane_totals?.core ?? entry.laneTotals?.core ?? null,
          cardio: capsuleSource.metrics?.lane_totals?.cardio ?? entry.laneTotals?.cardio ?? null,
          general: capsuleSource.metrics?.lane_totals?.general ?? entry.laneTotals?.general ?? 0
        }
      });
    });

    const byDate = new Map();
    rows.forEach((entry) => {
      byDate.set(entry.dateKey, entry);
    });

    return [...byDate.values()].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }

  function buildContinuousHistory(state) {
    const history = buildHistoryRows(state);
    if (!history.length) return [];

    const start = new Date(`${history[0].dateKey}T00:00:00`);
    const end = new Date(`${history[history.length - 1].dateKey}T00:00:00`);
    const byDate = new Map(history.map((entry) => [entry.dateKey, entry]));
    const rows = [];
    let carry = null;

    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      const dateKey = cursor.toISOString().slice(0, 10);
      const source = byDate.get(dateKey);
      const base = carry ? clone(carry) : {
        caloriesValue: null,
        bodyweightValue: null,
        laneTotals: { push: null, pull: null, core: null, cardio: null, general: 0 }
      };

      const next = {
        dateKey,
        caloriesValue: source?.caloriesValue ?? base.caloriesValue,
        bodyweightValue: source?.bodyweightValue ?? base.bodyweightValue,
        laneTotals: {
          push: source?.laneTotals?.push ?? base.laneTotals.push,
          pull: source?.laneTotals?.pull ?? base.laneTotals.pull,
          core: source?.laneTotals?.core ?? base.laneTotals.core,
          cardio: source?.laneTotals?.cardio ?? base.laneTotals.cardio,
          general: source?.laneTotals?.general ?? base.laneTotals.general
        }
      };

      carry = next;
      rows.push(next);
    }

    return rows;
  }

  function forecastValues(values, count = 2) {
    const base = values.filter((value) => Number.isFinite(value));
    if (!base.length) return Array(count).fill(0);
    const last = base[base.length - 1];
    const prev = base.length > 1 ? base[base.length - 2] : last;
    const delta = last - prev;
    const output = [];
    let cursor = last;
    for (let i = 0; i < count; i += 1) {
      cursor = Math.max(0, cursor + delta);
      output.push(round1(cursor));
    }
    return output;
  }

  function getGraphModel(state = load()) {
    const history = buildContinuousHistory(state);
    const laneDefs = [
      { key: "push", label: "push", copy: "Push lane blends older capsule V scores with new weighted press and push-up work." },
      { key: "pull", label: "pull", copy: "Pull lane carries forward the old graph-station pull history and adds live pulldown work." },
      { key: "core", label: "core", copy: "Core lane now behaves more like the old engine: compression, lean, and wall work carry forward instead of dropping to zero." },
      { key: "cardio", label: "cardio", copy: "Cardio lane carries machine and run work forward and projects the next two steps." }
    ];

    return laneDefs.map((lane) => {
      const primary = history.map((entry) => entry.laneTotals[lane.key] ?? 0);
      const caloriesGhost = history.map((entry) => entry.caloriesValue ?? 0);
      const bodyweightGhost = history.map((entry) => entry.bodyweightValue ?? 0);
      return {
        key: lane.key,
        label: lane.label,
        values: [...primary, ...forecastValues(primary)],
        caloriesGhost: [...caloriesGhost, ...forecastValues(caloriesGhost)],
        bodyweightGhost: [...bodyweightGhost, ...forecastValues(bodyweightGhost)],
        copy: lane.copy,
        capsuleCount: (state.capsules || []).length,
        historyCount: history.length
      };
    });
  }

  function closeCapsule() {
    return update((state) => {
      const capsule = buildCapsule(state);
      const immutableCapsule = buildImmutableCapsule(state);
      const existingIndex = state.capsules.findIndex((item) => item.id === capsule.id);
      if (existingIndex >= 0) {
        state.capsules[existingIndex] = { ...capsule, immutableCapsule };
      } else {
        state.capsules.push({ ...capsule, immutableCapsule });
      }
      state.capsuleClosed = true;
      state.day.capsule = "Closed";
    });
  }

  function update(mutator) {
    const state = load();
    mutator(state);
    save(state);
    return state;
  }

  return {
    load,
    save,
    update,
    closeCapsule,
    buildCapsule,
    buildImmutableCapsule,
    laneForProfile,
    scoreTrainingEntry,
    buildHistoryRows,
    buildContinuousHistory,
    getGraphModel,
    defaults: clone(defaults)
  };
})();
