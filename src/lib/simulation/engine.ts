export type Scenario = 'walkin' | 'digital' | 'breaksync';
export type Inputs = {
  seed: number;
  students: number;
  breakMinutes: number;
  preorderShare: number;
  stations: number;
  billingSeconds: number;
  prepSeconds: number;
  handoverSeconds: number;
  stock: number;
  patienceMinutes: number;
  leadMinutes: number;
  cancelShare: number;
  noShowShare: number;
};
export const defaults: Inputs = {
  seed: 42,
  students: 100,
  breakMinutes: 30,
  preorderShare: 0.45,
  stations: 3,
  billingSeconds: 35,
  prepSeconds: 90,
  handoverSeconds: 15,
  stock: 120,
  patienceMinutes: 15,
  leadMinutes: 10,
  cancelShare: 0.03,
  noShowShare: 0.03,
};
export type Event = {
  at: number;
  id: number;
  stage:
    | 'arrived'
    | 'billing'
    | 'kitchen'
    | 'ready'
    | 'collected'
    | 'abandoned'
    | 'rejected'
    | 'cancelled'
    | 'no-show';
};
export type Result = {
  scenario: Scenario;
  demand: number;
  fulfilled: number;
  abandoned: number;
  rejected: number;
  cancelled: number;
  noShow: number;
  stockouts: number;
  carryover: number;
  meanWait: number;
  p50: number;
  p90: number;
  walkinP90: number;
  orderToHandover: number;
  slotAdherence: number;
  peakQueue: number;
  utilization: number;
  preBreakWork: number;
  events: Event[];
  queueSamples: { at: number; count: number }[];
  waits: number[];
};
export function prng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const percentile = (values: number[], p: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)] : 0;
};
type Kind =
  'request' | 'arrival' | 'bill_done' | 'prep_done' | 'handover_done' | 'patience' | 'no_show';
type Outcome = 'collected' | 'abandoned' | 'rejected' | 'cancelled' | 'no-show';
type Job = {
  id: number;
  arrival: number;
  online: boolean;
  ordered: number;
  prep: number;
  patience: number;
  cancel: boolean;
  noShow: boolean;
  arrived: boolean;
  reserved: boolean;
  started: boolean;
  phase: string;
  outcome?: Outcome;
  promise: number;
  readyAt?: number;
};
/** Chronological event simulation; independent of the finer live SQL scheduler. */
export function simulate(input: Inputs, scenario: Scenario): Result {
  const students = Math.max(0, Math.min(1000, Math.floor(input.students))),
    stations = Math.max(0, Math.min(100, Math.floor(input.stations))),
    horizon = Math.max(1, input.breakMinutes) * 60,
    lead = Math.max(0, input.leadMinutes) * 60;
  const rng = prng(input.seed),
    jobs: Job[] = Array.from({ length: students }, (_, id) => {
      const arrival = rng() * horizon,
        online = rng() < input.preorderShare && scenario !== 'walkin',
        prep = Math.max(0.1, input.prepSeconds) * (0.65 + rng() * 0.7),
        patience = Math.max(0, input.patienceMinutes) * 60 * (0.5 + rng()),
        cancel = rng() < input.cancelShare,
        noShow = rng() < input.noShowShare;
      return {
        id,
        arrival,
        online,
        ordered: online ? arrival - lead : arrival,
        prep,
        patience,
        cancel,
        noShow,
        arrived: false,
        reserved: false,
        started: false,
        phase: 'new',
        promise: Math.ceil(arrival / 300) * 300 + 300,
      };
    });
  let sequence = 0,
    stock = Math.max(0, input.stock),
    billBusy = false,
    pickupBusy = false,
    work = 0,
    preBreakWork = 0,
    lastWorkEnd = horizon,
    peakQueue = 0,
    stockouts = 0,
    carryover = 0,
    adherent = 0,
    promised = 0;
  const queue: { at: number; seq: number; kind: Kind; job: Job; resource?: number }[] = [],
    events: Event[] = [],
    queueSamples: { at: number; count: number }[] = [],
    billQueue: Job[] = [],
    kitchenQueue: Job[] = [],
    pickupQueue: Job[] = [];
  const resources: { until: number; job: Job | null }[] = Array.from({ length: stations }, () => ({
      until: -lead,
      job: null,
    })),
    waits: number[] = [],
    walkinWaits: number[] = [],
    totalTimes: number[] = [];
  const schedule = (at: number, kind: Kind, job: Job, resource?: number) =>
    queue.push({ at, kind, job, resource, seq: sequence++ });
  const emit = (at: number, job: Job, stage: Event['stage']) =>
    events.push({ at, id: job.id, stage });
  function finish(job: Job, outcome: Outcome, at: number) {
    if (job.outcome) return;
    job.outcome = outcome;
    emit(at, job, outcome);
    if (job.reserved && !job.started && outcome !== 'collected') {
      stock++;
      job.reserved = false;
    }
  }
  function pumpKitchen(at: number) {
    for (let index = 0; index < resources.length; index++) {
      if (resources[index].job) continue;
      const next = kitchenQueue.findIndex(
        (j) =>
          !j.outcome &&
          !(scenario === 'breaksync' && j.online && stations > 1 && index === stations - 1),
      );
      if (next < 0) continue;
      const [job] = kitchenQueue.splice(next, 1);
      job.started = true;
      job.phase = 'kitchen';
      const end = at + job.prep;
      resources[index] = { until: end, job };
      work += job.prep;
      preBreakWork += Math.max(0, Math.min(end, 0) - Math.min(at, 0));
      lastWorkEnd = Math.max(lastWorkEnd, end);
      emit(at, job, 'kitchen');
      schedule(end, 'prep_done', job, index);
    }
  }
  function pumpBill(at: number) {
    if (billBusy) return;
    while (billQueue.length) {
      const job = billQueue.shift()!;
      if (job.outcome) continue;
      billBusy = true;
      job.phase = 'billing';
      emit(at, job, 'billing');
      schedule(at + Math.max(0, input.billingSeconds), 'bill_done', job);
      break;
    }
  }
  function pumpPickup(at: number) {
    if (pickupBusy) return;
    pickupQueue.sort(
      (a, b) =>
        Math.max(a.arrival, a.readyAt ?? 0) - Math.max(b.arrival, b.readyAt ?? 0) || a.id - b.id,
    );
    while (pickupQueue.length) {
      const job = pickupQueue.shift()!;
      if (job.outcome || !job.arrived) continue;
      pickupBusy = true;
      job.phase = 'handover';
      const end = at + Math.max(0.1, input.handoverSeconds);
      lastWorkEnd = Math.max(lastWorkEnd, end);
      schedule(end, 'handover_done', job);
      break;
    }
  }
  function enqueuePickup(job: Job, at: number) {
    if (
      job.arrived &&
      job.readyAt !== undefined &&
      !job.outcome &&
      job.phase !== 'handover' &&
      !pickupQueue.includes(job)
    ) {
      job.phase = 'pickup_wait';
      pickupQueue.push(job);
      pumpPickup(at);
    }
  }
  function estimatedFinish(job: Job, at: number) {
    const eligible = resources.filter((_, index) => !(stations > 1 && index === stations - 1));
    const parallel = Math.max(1, eligible.length),
      remaining = eligible.reduce((s, r) => s + Math.max(0, r.until - at), 0),
      queued = kitchenQueue.filter((j) => !j.outcome).reduce((s, j) => s + j.prep, 0),
      ready = at + (remaining + queued) / parallel + job.prep;
    return (
      Math.max(job.arrival, ready) +
      (pickupQueue.filter((j) => !j.outcome).length + 1) * Math.max(0.1, input.handoverSeconds)
    );
  }
  for (const job of jobs) {
    schedule(job.ordered, 'request', job);
    if (!job.noShow || !job.online) {
      schedule(job.arrival, 'arrival', job);
      schedule(job.arrival + job.patience, 'patience', job);
    }
  }
  while (queue.length) {
    queue.sort((a, b) => a.at - b.at || a.seq - b.seq);
    const event = queue.shift()!,
      { at, job } = event;
    if (event.kind === 'request') {
      if (job.online && job.cancel) {
        finish(job, 'cancelled', at);
        continue;
      }
      if (stock <= 0) {
        stockouts++;
        finish(job, 'rejected', at);
        continue;
      }
      if (!stations) {
        finish(job, 'rejected', at);
        continue;
      }
      if (scenario === 'breaksync' && job.online && estimatedFinish(job, at) > job.promise) {
        finish(job, 'rejected', at);
        continue;
      }
      stock--;
      job.reserved = true;
      if (job.online) {
        job.phase = 'kitchen_wait';
        kitchenQueue.push(job);
        pumpKitchen(at);
      } else {
        job.phase = 'billing_wait';
        billQueue.push(job);
        pumpBill(at);
      }
    } else if (event.kind === 'arrival') {
      if (job.outcome) continue;
      job.arrived = true;
      emit(at, job, 'arrived');
      if (job.readyAt !== undefined) {
        emit(at, job, 'ready');
        enqueuePickup(job, at);
      }
    } else if (event.kind === 'bill_done') {
      billBusy = false;
      if (!job.outcome) {
        job.phase = 'kitchen_wait';
        kitchenQueue.push(job);
        pumpKitchen(at);
      }
      pumpBill(at);
    } else if (event.kind === 'prep_done') {
      resources[event.resource!].job = null;
      job.readyAt = at;
      if (!job.outcome) {
        job.phase = 'ready';
        emit(at, job, 'ready');
        if (job.online && job.noShow) schedule(Math.max(job.arrival, at) + 300, 'no_show', job);
        else enqueuePickup(job, at);
      }
      pumpKitchen(at);
    } else if (event.kind === 'handover_done') {
      pickupBusy = false;
      if (!job.outcome) {
        finish(job, 'collected', at);
        if (at > horizon) carryover++;
        waits.push(at - job.arrival);
        totalTimes.push(at - job.ordered);
        if (!job.online) walkinWaits.push(at - job.arrival);
        else {
          promised++;
          if (at <= job.promise) adherent++;
        }
      }
      pumpPickup(at);
    } else if (event.kind === 'patience') {
      if (job.phase !== 'handover' && !job.outcome) {
        finish(job, 'abandoned', at);
        pumpBill(at);
        pumpKitchen(at);
        pumpPickup(at);
      }
    } else if (event.kind === 'no_show') finish(job, 'no-show', at);
    peakQueue = Math.max(
      peakQueue,
      jobs.filter((j) => j.arrived && !j.outcome && j.phase !== 'handover' && j.phase !== 'billing')
        .length,
    );
    queueSamples.push({
      at,
      count: jobs.filter(
        (j) => j.arrived && !j.outcome && j.phase !== 'handover' && j.phase !== 'billing',
      ).length,
    });
  }
  const count = (outcome: Outcome) => jobs.filter((j) => j.outcome === outcome).length;
  return {
    scenario,
    demand: students,
    fulfilled: count('collected'),
    abandoned: count('abandoned'),
    rejected: count('rejected'),
    cancelled: count('cancelled'),
    noShow: count('no-show'),
    stockouts,
    carryover,
    meanWait: waits.length ? waits.reduce((s, x) => s + x, 0) / waits.length / 60 : 0,
    p50: percentile(waits, 0.5) / 60,
    p90: percentile(waits, 0.9) / 60,
    walkinP90: percentile(walkinWaits, 0.9) / 60,
    orderToHandover: totalTimes.length
      ? totalTimes.reduce((s, x) => s + x, 0) / totalTimes.length / 60
      : 0,
    slotAdherence: promised ? adherent / promised : 0,
    peakQueue,
    utilization: stations ? work / ((lastWorkEnd + lead) * stations) : 0,
    preBreakWork: preBreakWork / 60,
    events,
    queueSamples,
    waits: waits.map((seconds) => seconds / 60),
  };
}
export function compare(input: Inputs) {
  return (['walkin', 'digital', 'breaksync'] as Scenario[]).map((s) => simulate(input, s));
}
