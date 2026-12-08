import { MatRequest, Material, Site, Stage, Txn, User } from './models';

const DAY = 86_400_000;
export const daysAgo = (n: number) => new Date(Date.now() - n * DAY);
const daysAhead = (n: number) => new Date(Date.now() + n * DAY);

export const USERS: User[] = [
  { id: 'u-owner', name: 'Suresh Reddy', username: 'owner', password: 'owner123', role: 'owner' },
  { id: 'u-ravi', name: 'Ravi Kumar', username: 'manager', password: 'manager123', role: 'manager' },
  { id: 'u-anil', name: 'Anil Sharma', username: 'anil', password: 'manager123', role: 'manager' },
  { id: 'u-prakash', name: 'Prakash N', username: 'prakash', password: 'manager123', role: 'manager' },
  { id: 'u-imran', name: 'Imran Khan', username: 'imran', password: 'manager123', role: 'manager' }
];

export const SITES: Site[] = [
  { id: 'gv', name: 'Green Valley Residency', location: 'Whitefield, Bengaluru', manager: 'Ravi Kumar', startDate: new Date('2026-11-01'), status: 'Active', budget: 500000 },
  { id: 'lv', name: 'Lakeview Towers', location: 'Hebbal, Bengaluru', manager: 'Anil Sharma', startDate: new Date('2026-06-10'), status: 'Active', budget: 1200000 },
  { id: 'sr', name: 'Sunrise Villas', location: 'Sarjapur, Bengaluru', manager: 'Prakash N', startDate: new Date('2026-07-15'), status: 'Active', budget: 520000 },
  { id: 'mp', name: 'Metro Plaza', location: 'Electronic City, Bengaluru', manager: 'Imran Khan', startDate: new Date('2026-04-01'), status: 'Active', budget: 1000000 }
];

export const MATERIALS: Material[] = [
  { id: 'steel', name: 'Steel', baseUnit: 'KG', units: [{ unit: 'Ton', factor: 1000 }, { unit: 'KG', factor: 1 }], displayUnit: 'Ton', displayFactor: 1000, lowLevel: 300, rate: 65, active: true },
  { id: 'cement', name: 'Cement', baseUnit: 'Bags', units: [{ unit: 'Bags', factor: 1 }], displayUnit: 'Bags', displayFactor: 1, lowLevel: 50, rate: 380, active: true },
  { id: 'sand', name: 'Sand / Mud', baseUnit: 'cu ft', units: [{ unit: 'cu ft', factor: 1 }], displayUnit: 'cu ft', displayFactor: 1, lowLevel: 200, rate: 55, active: true },
  { id: 'stones', name: 'Stones / Aggregates', baseUnit: 'cu ft', units: [{ unit: 'cu ft', factor: 1 }], displayUnit: 'cu ft', displayFactor: 1, lowLevel: 200, rate: 45, active: true },
  { id: 'bricks', name: 'Bricks', baseUnit: 'Pcs', units: [{ unit: 'Pcs', factor: 1 }], displayUnit: 'Pcs', displayFactor: 1, lowLevel: 2000, rate: 9, active: true },
  { id: 'wire', name: 'Binding Wire', baseUnit: 'KG', units: [{ unit: 'KG', factor: 1 }], displayUnit: 'KG', displayFactor: 1, lowLevel: 20, rate: 80, active: true }
];

/** [site, material, received, used per stage (Foundation, Basement, Ground Floor), area per stage, days since last use] */
type Row = [string, string, number, [number, number, number], [number, number, number], number];
const A: [number, number, number] = [1000, 1000, 1000];
const split = (u: number): [number, number, number] => {
  const f = Math.round(u * 0.45), b = Math.round(u * 0.3);
  return [f, b, u - f - b];
};
const ROWS: Row[] = [
  // Green Valley: same figures as the stage-wise consumption slide
  ['gv', 'steel', 1000, [200, 300, 250], [1000, 1000, 1000], 3],
  ['gv', 'cement', 400, [110, 95, 75], [1000, 900, 800], 3],
  ['gv', 'sand', 1200, [350, 300, 200], [1000, 1000, 700], 3],
  ['gv', 'stones', 1100, [320, 240, 120], [1000, 800, 600], 3],
  ['gv', 'bricks', 12000, [1500, 3200, 5500], [400, 1000, 1000], 3],
  // Other sites
  ['lv', 'steel', 6500, split(4700), A, 4], ['lv', 'cement', 500, split(410), A, 6], ['lv', 'sand', 900, split(600), A, 8],
  ['lv', 'stones', 800, split(540), A, 45], ['lv', 'bricks', 14000, split(10800), A, 5],
  ['sr', 'steel', 3000, split(2100), A, 7], ['sr', 'cement', 450, split(370), A, 38], ['sr', 'sand', 700, split(450), A, 9],
  ['sr', 'stones', 600, split(380), A, 12], ['sr', 'bricks', 8000, split(5500), A, 10],
  ['mp', 'steel', 8000, split(5900), A, 2], ['mp', 'cement', 700, split(570), A, 4], ['mp', 'sand', 1000, split(700), A, 6],
  ['mp', 'stones', 900, split(600), A, 11], ['mp', 'bricks', 12000, split(8000), A, 52]
];

const STAGE_LIST: Stage[] = ['Foundation', 'Basement', 'Ground Floor'];

export function buildTxns(): Txn[] {
  const out: Txn[] = [];
  let id = 1;
  const managerOf = (s: string) => SITES.find(x => x.id === s)!.manager;
  for (const [site, mat, received, used, area, last] of ROWS) {
    const onRequest = site === 'gv' && mat === 'steel';
    out.push({ id: id++, at: daysAgo(onRequest ? 28 : last + 40), siteId: site, materialId: mat, type: 'Received', ref: onRequest ? 'REQ-1042' : 'Delivery', qty: received, by: managerOf(site) });
    used.forEach((qty, i) => {
      out.push({
        id: id++, at: daysAgo(last + (2 - i) * 10), siteId: site, materialId: mat, type: 'Consumed',
        ref: STAGE_LIST[i], stage: STAGE_LIST[i], qty, area: area[i], by: managerOf(site)
      });
    });
  }
  // Request trail for Green Valley steel
  out.push(
    { id: id++, at: daysAgo(30), siteId: 'gv', materialId: 'steel', type: 'Requested', ref: 'REQ-1042', qty: 1000, by: 'Ravi Kumar' },
    { id: id++, at: daysAgo(30), siteId: 'gv', materialId: 'steel', type: 'Approved', ref: 'REQ-1042', qty: 1000, by: 'Suresh Reddy' },
    { id: id++, at: daysAgo(1), siteId: 'gv', materialId: 'steel', type: 'Requested', ref: 'REQ-1058', qty: 1000, by: 'Ravi Kumar' }
  );
  return out.map(t => ({ ...t, rate: rateOf(t.materialId) }));
}

const rateOf = (id: string) => MATERIALS.find(m => m.id === id)!.rate;

const SEED_REQUESTS: Omit<MatRequest, 'rate'>[] = [
  { id: 'REQ-1058', siteId: 'gv', materialId: 'steel', qty: 1000, approvedQty: null, neededBy: daysAhead(3), reason: 'Next stage: first floor', status: 'Pending', requestedBy: 'Ravi Kumar', requestedAt: daysAgo(1) },
  { id: 'REQ-1057', siteId: 'mp', materialId: 'cement', qty: 200, approvedQty: null, neededBy: daysAhead(4), reason: 'Plastering work', status: 'Pending', requestedBy: 'Imran Khan', requestedAt: daysAgo(1) },
  { id: 'REQ-1056', siteId: 'sr', materialId: 'sand', qty: 400, approvedQty: null, neededBy: daysAhead(5), reason: 'Flooring', status: 'Pending', requestedBy: 'Prakash N', requestedAt: daysAgo(2) },
  { id: 'REQ-1042', siteId: 'gv', materialId: 'steel', qty: 1000, approvedQty: 1000, neededBy: daysAgo(25), reason: 'Reinforcement for foundation, basement and ground floor', status: 'Approved', requestedBy: 'Ravi Kumar', requestedAt: daysAgo(30), ownerRemarks: 'Approved. Deliver on time', received: true },
  { id: 'REQ-1031', siteId: 'gv', materialId: 'sand', qty: 500, approvedQty: null, neededBy: daysAgo(30), reason: 'Extra sand', status: 'Rejected', requestedBy: 'Ravi Kumar', requestedAt: daysAgo(35), ownerRemarks: 'Use existing stock first' }
];
export const REQUESTS: MatRequest[] = SEED_REQUESTS.map(r => ({ ...r, rate: rateOf(r.materialId) }));

/** Planned steel per stage at Green Valley (KG), optional */
export const PLANS: Record<string, number> = { Foundation: 220, Basement: 280, 'Ground Floor': 300 };
