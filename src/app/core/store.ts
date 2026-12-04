import { Injectable, computed, signal } from '@angular/core';
import { IdleItem, MatRequest, Material, ReqStatus, Role, Site, Stage, Txn, TxnType, User } from './models';
import { MATERIALS, PLANS, REQUESTS, SITES, USERS, buildTxns } from './seed';

const DAY = 86_400_000;
const PLUS: TxnType[] = ['Received', 'Transfer in'];
const MINUS: TxnType[] = ['Consumed', 'Transfer out'];
const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** Single source of truth for the portal (demo data in memory; swap for Spring Boot REST calls). */
@Injectable({ providedIn: 'root' })
export class Store {
  readonly users = USERS;
  readonly user = signal<User>(USERS[0]);
  readonly role = computed<Role>(() => this.user().role);

  readonly sites = signal<Site[]>(SITES);
  readonly materials = signal<Material[]>(MATERIALS);
  readonly requests = signal<MatRequest[]>(REQUESTS);
  readonly txns = signal<Txn[]>(buildTxns());
  readonly plans = signal<Record<string, number>>(PLANS);
  readonly remarks = signal<Record<string, string>>({ Foundation: 'As planned', Basement: 'Extra column bars' });

  private seq = 1000;
  private txnSeq = 10_000;

  /** Sites the signed-in user may see (rule 1: managers only see their assigned sites) */
  readonly mySites = computed(() => {
    const u = this.user();
    return u.role === 'owner' ? this.sites() : this.sites().filter(s => u.siteIds.includes(s.id));
  });

  /** Stock per site|material = received + transfers in − consumed − transfers out (rules 3 and 4) */
  readonly balances = computed(() => {
    const m = new Map<string, number>();
    for (const t of this.txns()) {
      const k = `${t.siteId}|${t.materialId}`;
      const sign = PLUS.includes(t.type) ? 1 : MINUS.includes(t.type) ? -1 : 0;
      if (sign) m.set(k, (m.get(k) ?? 0) + sign * t.qty);
    }
    return m;
  });

  readonly lowStock = computed(() => {
    const out: { siteId: string; materialId: string; qty: number }[] = [];
    for (const s of this.sites()) for (const mat of this.materials()) {
      const qty = this.available(s.id, mat.id);
      if (mat.active && qty > 0 && qty < mat.lowLevel) out.push({ siteId: s.id, materialId: mat.id, qty });
    }
    return out;
  });

  /** Stock not used for more than 30 days: can be moved to another site */
  readonly idleItems = computed<IdleItem[]>(() => {
    const out: IdleItem[] = [];
    for (const s of this.sites()) for (const mat of this.materials()) {
      const qty = this.available(s.id, mat.id);
      if (qty <= 0) continue;
      const mine = this.txns().filter(t => t.siteId === s.id && t.materialId === mat.id);
      const used = mine.filter(t => t.type === 'Consumed');
      const ref = (used.length ? used : mine.filter(t => PLUS.includes(t.type)))
        .reduce((a, t) => Math.max(a, t.at.getTime()), 0);
      const days = Math.floor((Date.now() - ref) / DAY);
      if (days > 30) out.push({ key: `${s.id}|${mat.id}`, siteId: s.id, siteName: s.name, materialId: mat.id, materialName: mat.name, qty, unit: mat.baseUnit, days });
    }
    return out.sort((a, b) => b.days - a.days);
  });
  readonly idleKeys = computed(() => new Set(this.idleItems().map(i => i.key)));

  // ---- lookups and formatting ----
  site = (id: string) => this.sites().find(s => s.id === id);
  material = (id: string) => this.materials().find(m => m.id === id);
  siteName = (id: string) => this.site(id)?.name ?? id;
  materialName = (id: string) => this.material(id)?.name ?? id;
  available = (siteId: string, materialId: string) => this.balances().get(`${siteId}|${materialId}`) ?? 0;
  isLow = (siteId: string, materialId: string) => {
    const m = this.material(materialId);
    return !!m && this.available(siteId, materialId) < m.lowLevel;
  };
  isIdle = (siteId: string, materialId: string) => this.idleKeys().has(`${siteId}|${materialId}`);
  toBase = (materialId: string, qty: number, unit: string) =>
    qty * (this.material(materialId)?.units.find(u => u.unit === unit)?.factor ?? 1);
  /** e.g. 1000 -> "1,000 KG" */
  show(materialId: string, base: number): string {
    return `${num(base)} ${this.material(materialId)?.baseUnit ?? ''}`.trim();
  }
  /** Owner reports: steel shown in Ton */
  showDisplay(materialId: string, base: number): string {
    const m = this.material(materialId);
    return m ? `${num(base / m.displayFactor)} ${m.displayUnit}` : num(base);
  }
  displayNum = (materialId: string, base: number) => base / (this.material(materialId)?.displayFactor ?? 1);

  // ---- session ----
  readonly authed = signal(false);
  /** Validates credentials; returns true and starts the session when they match */
  login(username: string, password: string): boolean {
    const u = this.users.find(x => x.username === username.trim().toLowerCase() && x.password === password);
    if (!u) return false;
    this.user.set(u);
    this.authed.set(true);
    return true;
  }
  logout() { this.authed.set(false); }
  home = (role: Role = this.role()) => (role === 'owner' ? '/owner/dashboard' : '/site/home');

  // ---- commands ----
  private add(t: Omit<Txn, 'id' | 'at' | 'by'> & { at?: Date }) {
    this.txns.update(list => [...list, { ...t, id: ++this.txnSeq, at: t.at ?? new Date(), by: this.user().name }]);
  }

  createSite(s: Omit<Site, 'id'>) {
    this.sites.update(l => [...l, { ...s, id: 's' + (l.length + 1) }]);
  }

  addMaterial(name: string, baseUnit: string, lowLevel: number) {
    this.materials.update(l => [...l, {
      id: name.toLowerCase().replace(/\W+/g, '-'), name, baseUnit, units: [{ unit: baseUnit, factor: 1 }],
      displayUnit: baseUnit, displayFactor: 1, lowLevel, active: true
    }]);
  }

  submitRequest(r: { siteId: string; materialId: string; qty: number; neededBy: Date; reason: string }): string {
    const id = `REQ-${++this.seq + 58}`;
    this.requests.update(l => [{
      ...r, id, approvedQty: null, status: 'Pending', requestedBy: this.user().name, requestedAt: new Date()
    }, ...l]);
    this.add({ siteId: r.siteId, materialId: r.materialId, type: 'Requested', ref: id, qty: r.qty });
    return id;
  }

  decide(id: string, status: Exclude<ReqStatus, 'Pending'>, approvedQty: number, remarks: string) {
    const req = this.requests().find(r => r.id === id);
    if (!req) return;
    this.requests.update(l => l.map(r => r.id === id
      ? { ...r, status, approvedQty: status === 'Approved' ? approvedQty : null, ownerRemarks: remarks } : r));
    this.add({ siteId: req.siteId, materialId: req.materialId, type: status === 'Approved' ? 'Approved' : 'Rejected', ref: id, qty: approvedQty, remarks });
  }

  /** Stock only increases here, when the site confirms delivery (rule 3) */
  receive(p: { siteId: string; materialId: string; qty: number; date: Date; supplier: string; requestId?: string }) {
    this.add({ siteId: p.siteId, materialId: p.materialId, type: 'Received', ref: p.requestId ?? 'Delivery', qty: p.qty, at: p.date, remarks: p.supplier });
    if (p.requestId) this.requests.update(l => l.map(r => r.id === p.requestId ? { ...r, received: true } : r));
  }

  /** Rule 8: usage above available stock is refused */
  recordUsage(p: { siteId: string; materialId: string; stage: Stage; qty: number; area: number }): { ok: boolean; message: string } {
    const avail = this.available(p.siteId, p.materialId);
    if (p.qty > avail) return { ok: false, message: `Only ${this.show(p.materialId, avail)} available. Ask the owner for an adjustment.` };
    this.add({ siteId: p.siteId, materialId: p.materialId, type: 'Consumed', ref: p.stage, stage: p.stage, qty: p.qty, area: p.area });
    return { ok: true, message: `${this.show(p.materialId, p.qty)} saved for ${p.stage}` };
  }

  transfer(p: { fromSite: string; toSite: string; materialId: string; qty: number; remarks: string }) {
    const ref = `TRF-${++this.seq}`;
    this.add({ siteId: p.fromSite, materialId: p.materialId, type: 'Transfer out', ref, qty: p.qty, remarks: `To ${this.siteName(p.toSite)}. ${p.remarks}` });
    this.add({ siteId: p.toSite, materialId: p.materialId, type: 'Transfer in', ref, qty: p.qty, remarks: `From ${this.siteName(p.fromSite)}. ${p.remarks}` });
    return ref;
  }

  // ---- stage-wise ----
  stageUsage(siteId: string, materialId: string, stage: Stage) {
    const rows = this.txns().filter(t => t.siteId === siteId && t.materialId === materialId && t.type === 'Consumed' && t.stage === stage);
    return { qty: rows.reduce((a, t) => a + t.qty, 0), area: rows.reduce((a, t) => a + (t.area ?? 0), 0) };
  }
  received(siteId: string, materialId: string) {
    return this.txns().filter(t => t.siteId === siteId && t.materialId === materialId && PLUS.includes(t.type)).reduce((a, t) => a + t.qty, 0);
  }
  consumed(siteId: string, materialId: string) {
    return this.txns().filter(t => t.siteId === siteId && t.materialId === materialId && t.type === 'Consumed').reduce((a, t) => a + t.qty, 0);
  }
}
