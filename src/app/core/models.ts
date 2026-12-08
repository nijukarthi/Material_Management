export type Role = 'owner' | 'manager';
export type TxnType = 'Requested' | 'Approved' | 'Rejected' | 'Received' | 'Consumed' | 'Transfer out' | 'Transfer in';
export type ReqStatus = 'Pending' | 'Approved' | 'Rejected';
export type SiteStatus = 'Planning' | 'Active' | 'On hold' | 'Completed';

export const STAGES = ['Foundation', 'Basement', 'Ground Floor'] as const;
export type Stage = (typeof STAGES)[number];

export interface User { id: string; name: string; username: string; password: string; role: Role }

export interface Site {
  id: string; name: string; location: string; manager: string; startDate: Date; status: SiteStatus;
  budget: number;            // material budget in rupees
}

export interface UnitOption { unit: string; factor: number } // factor = how many base units in 1 unit

export interface Material {
  id: string; name: string;
  baseUnit: string;          // stock is always stored in this unit
  units: UnitOption[];       // units a user may type in (Steel: Ton, KG)
  displayUnit: string;       // unit used in owner reports
  displayFactor: number;     // base units per display unit
  lowLevel: number;          // in base unit
  rate: number;              // rupees per base unit
  active: boolean;
}

export interface Txn {
  id: number; at: Date; siteId: string; materialId: string; type: TxnType;
  ref: string; stage?: Stage; qty: number; area?: number; by: string; remarks?: string;
  rate?: number;             // rupees per base unit at the time of the entry
}

export interface MatRequest {
  id: string; siteId: string; materialId: string; qty: number; approvedQty: number | null;
  neededBy: Date; reason: string; status: ReqStatus; requestedBy: string; requestedAt: Date;
  ownerRemarks?: string; received?: boolean;
  rate: number;              // price locked when the request was raised
  autoApproved?: boolean;    // approved by the system because it was within budget
}

/** One entry of a site's money trail */
export interface MoneyEntry extends Txn {
  rate: number;
  value: number;             // qty x rate
  impact: number;            // change to the budget used (0 when the entry costs nothing new)
  balance: number;           // budget left after this entry
}

export interface IdleItem {
  key: string; siteId: string; siteName: string; materialId: string; materialName: string;
  qty: number; unit: string; days: number;
}
