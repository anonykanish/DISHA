import type {
  Announcement,
  Checkpoint,
  Department,
  Hospital,
  MapEdge,
  MapNode,
} from '@/lib/types';

// ---------------------------------------------------------------------------
// Fictional demonstration hospital + three-floor wayfinding map.
// Distances are clearly-labelled estimates for the demonstration map.
// ---------------------------------------------------------------------------

export const HOSPITALS: Hospital[] = [
  {
    id: 'hosp-disha-demo',
    name: 'Disha Demo Government Hospital',
    shortName: 'Disha Demo Hospital',
    address: '1 Demonstration Road, Civil Lines',
    city: 'Demo City',
    floors: 3,
    isDemo: true,
    demoNote: 'A fictional hospital for demonstration only.',
  },
];

export const DEPARTMENTS: Department[] = [
  // Ground floor
  { id: 'dept-registration', hospitalId: 'hosp-disha-demo', nameKey: 'departments.registration', name: 'Registration', floor: 0, block: 'Block A', counter: 'C1', nodeId: 'gf-registration', category: 'registration', averageServiceMinutes: 4, active: true },
  { id: 'dept-general-opd', hospitalId: 'hosp-disha-demo', nameKey: 'departments.generalOpd', name: 'General OPD', floor: 0, block: 'Block A', counter: 'C2–C4', nodeId: 'gf-general-opd', category: 'opd', averageServiceMinutes: 10, active: true },
  { id: 'dept-emergency', hospitalId: 'hosp-disha-demo', nameKey: 'departments.emergency', name: 'Emergency', floor: 0, block: 'Block B', counter: 'C5', nodeId: 'gf-emergency', category: 'emergency', averageServiceMinutes: 15, active: true },
  { id: 'dept-pharmacy', hospitalId: 'hosp-disha-demo', nameKey: 'departments.pharmacy', name: 'Pharmacy', floor: 0, block: 'Block B', counter: 'C6', nodeId: 'gf-pharmacy', category: 'pharmacy', averageServiceMinutes: 5, active: true },
  { id: 'dept-help', hospitalId: 'hosp-disha-demo', nameKey: 'departments.helpDesk', name: 'Help desk', floor: 0, block: 'Block A', counter: 'H1', nodeId: 'gf-help', category: 'help', averageServiceMinutes: 6, active: true },
  // First floor
  { id: 'dept-lab', hospitalId: 'hosp-disha-demo', nameKey: 'departments.lab', name: 'Pathology laboratory', floor: 1, block: 'Block C', counter: 'L1', nodeId: 'f1-lab', category: 'lab', averageServiceMinutes: 8, active: true },
  { id: 'dept-blood', hospitalId: 'hosp-disha-demo', nameKey: 'departments.bloodSample', name: 'Blood sample collection', floor: 1, block: 'Block C', counter: 'L2', nodeId: 'f1-blood', category: 'lab', averageServiceMinutes: 6, active: true },
  { id: 'dept-radiology', hospitalId: 'hosp-disha-demo', nameKey: 'departments.radiology', name: 'Radiology', floor: 1, block: 'Block C', counter: 'R1', nodeId: 'f1-radiology', category: 'lab', averageServiceMinutes: 12, active: true },
  { id: 'dept-xray', hospitalId: 'hosp-disha-demo', nameKey: 'departments.xray', name: 'X-ray department', floor: 1, block: 'Block C', counter: 'R2', nodeId: 'f1-xray', category: 'lab', averageServiceMinutes: 12, active: true },
  { id: 'dept-report', hospitalId: 'hosp-disha-demo', nameKey: 'departments.reportCollection', name: 'Report collection', floor: 1, block: 'Block C', counter: 'R3', nodeId: 'f1-report', category: 'lab', averageServiceMinutes: 4, active: true },
  // Second floor
  { id: 'dept-specialist', hospitalId: 'hosp-disha-demo', nameKey: 'departments.specialistOpd', name: 'Specialist OPD', floor: 2, block: 'Block D', counter: 'S1', nodeId: 'f2-specialist', category: 'opd', averageServiceMinutes: 10, active: true },
  { id: 'dept-cardiology', hospitalId: 'hosp-disha-demo', nameKey: 'departments.cardiology', name: 'Cardiology', floor: 2, block: 'Block D', counter: 'S2', nodeId: 'f2-cardiology', category: 'opd', averageServiceMinutes: 14, active: true },
  { id: 'dept-ortho', hospitalId: 'hosp-disha-demo', nameKey: 'departments.orthopaedics', name: 'Orthopaedics', floor: 2, block: 'Block D', counter: 'S3', nodeId: 'f2-ortho', category: 'opd', averageServiceMinutes: 12, active: true },
  { id: 'dept-ent', hospitalId: 'hosp-disha-demo', nameKey: 'departments.ent', name: 'ENT', floor: 2, block: 'Block D', counter: 'S4', nodeId: 'f2-ent', category: 'opd', averageServiceMinutes: 10, active: true },
  { id: 'dept-followup', hospitalId: 'hosp-disha-demo', nameKey: 'departments.followup', name: 'Follow-up counter', floor: 2, block: 'Block D', counter: 'S5', nodeId: 'f2-followup', category: 'followup', averageServiceMinutes: 8, active: true },
];

export const MAP_NODES: MapNode[] = [
  // Ground floor
  { id: 'gf-entrance', hospitalId: 'hosp-disha-demo', floor: 0, x: 560, y: 610, nameKey: 'facilities.entrance', name: 'Main entrance', type: 'entrance', accessible: true },
  { id: 'gf-waiting', hospitalId: 'hosp-disha-demo', floor: 0, x: 560, y: 490, nameKey: 'facilities.waiting', name: 'Waiting area', type: 'waiting', accessible: true },
  { id: 'gf-registration', hospitalId: 'hosp-disha-demo', floor: 0, x: 620, y: 320, nameKey: 'departments.registration', name: 'Registration', type: 'registration', accessible: true },
  { id: 'gf-general-opd', hospitalId: 'hosp-disha-demo', floor: 0, x: 790, y: 320, nameKey: 'departments.generalOpd', name: 'General OPD', type: 'department', accessible: true },
  { id: 'gf-emergency', hospitalId: 'hosp-disha-demo', floor: 0, x: 770, y: 500, nameKey: 'departments.emergency', name: 'Emergency', type: 'emergency', accessible: true },
  { id: 'gf-pharmacy', hospitalId: 'hosp-disha-demo', floor: 0, x: 900, y: 500, nameKey: 'departments.pharmacy', name: 'Pharmacy', type: 'pharmacy', accessible: true },
  { id: 'gf-help', hospitalId: 'hosp-disha-demo', floor: 0, x: 440, y: 320, nameKey: 'departments.helpDesk', name: 'Help desk', type: 'help', accessible: true },
  { id: 'gf-water', hospitalId: 'hosp-disha-demo', floor: 0, x: 280, y: 320, nameKey: 'facilities.water', name: 'Drinking water', type: 'water', accessible: true },
  { id: 'gf-toilet-acc', hospitalId: 'hosp-disha-demo', floor: 0, x: 110, y: 320, nameKey: 'facilities.toiletAccessible', name: 'Accessible toilets', type: 'toilet-accessible', accessible: true },
  { id: 'gf-lift', hospitalId: 'hosp-disha-demo', floor: 0, x: 180, y: 120, nameKey: 'facilities.lift', name: 'Lift', type: 'lift', accessible: true },
  { id: 'gf-stairs', hospitalId: 'hosp-disha-demo', floor: 0, x: 320, y: 120, nameKey: 'facilities.stairs', name: 'Stairs', type: 'stairs', accessible: false },
  // First floor
  { id: 'f1-lift', hospitalId: 'hosp-disha-demo', floor: 1, x: 180, y: 120, nameKey: 'facilities.lift', name: 'Lift', type: 'lift', accessible: true },
  { id: 'f1-stairs', hospitalId: 'hosp-disha-demo', floor: 1, x: 320, y: 120, nameKey: 'facilities.stairs', name: 'Stairs', type: 'stairs', accessible: false },
  { id: 'f1-lab', hospitalId: 'hosp-disha-demo', floor: 1, x: 110, y: 320, nameKey: 'departments.lab', name: 'Pathology laboratory', type: 'lab', accessible: true },
  { id: 'f1-blood', hospitalId: 'hosp-disha-demo', floor: 1, x: 280, y: 320, nameKey: 'departments.bloodSample', name: 'Blood sample collection', type: 'lab', accessible: true },
  { id: 'f1-radiology', hospitalId: 'hosp-disha-demo', floor: 1, x: 450, y: 320, nameKey: 'departments.radiology', name: 'Radiology', type: 'radiology', accessible: true },
  { id: 'f1-xray', hospitalId: 'hosp-disha-demo', floor: 1, x: 620, y: 320, nameKey: 'departments.xray', name: 'X-ray department', type: 'radiology', accessible: true },
  { id: 'f1-report', hospitalId: 'hosp-disha-demo', floor: 1, x: 790, y: 320, nameKey: 'departments.reportCollection', name: 'Report collection', type: 'collection', accessible: true },
  { id: 'f1-waiting', hospitalId: 'hosp-disha-demo', floor: 1, x: 560, y: 490, nameKey: 'facilities.waiting', name: 'Waiting area', type: 'waiting', accessible: true },
  { id: 'f1-toilet', hospitalId: 'hosp-disha-demo', floor: 1, x: 790, y: 490, nameKey: 'facilities.toilet', name: 'Toilets', type: 'toilet', accessible: true },
  // Second floor
  { id: 'f2-lift', hospitalId: 'hosp-disha-demo', floor: 2, x: 180, y: 120, nameKey: 'facilities.lift', name: 'Lift', type: 'lift', accessible: true },
  { id: 'f2-stairs', hospitalId: 'hosp-disha-demo', floor: 2, x: 320, y: 120, nameKey: 'facilities.stairs', name: 'Stairs', type: 'stairs', accessible: false },
  { id: 'f2-specialist', hospitalId: 'hosp-disha-demo', floor: 2, x: 300, y: 320, nameKey: 'departments.specialistOpd', name: 'Specialist OPD', type: 'department', accessible: true },
  { id: 'f2-cardiology', hospitalId: 'hosp-disha-demo', floor: 2, x: 480, y: 320, nameKey: 'departments.cardiology', name: 'Cardiology', type: 'department', accessible: true },
  { id: 'f2-ortho', hospitalId: 'hosp-disha-demo', floor: 2, x: 660, y: 320, nameKey: 'departments.orthopaedics', name: 'Orthopaedics', type: 'department', accessible: true },
  { id: 'f2-ent', hospitalId: 'hosp-disha-demo', floor: 2, x: 840, y: 320, nameKey: 'departments.ent', name: 'ENT', type: 'department', accessible: true },
  { id: 'f2-followup', hospitalId: 'hosp-disha-demo', floor: 2, x: 560, y: 490, nameKey: 'departments.followup', name: 'Follow-up counter', type: 'counter', accessible: true },
  { id: 'f2-waiting', hospitalId: 'hosp-disha-demo', floor: 2, x: 360, y: 490, nameKey: 'facilities.waiting', name: 'Waiting area', type: 'waiting', accessible: true },
];

const e = (
  source: string,
  target: string,
  distance: number,
  transition: 'walk' | 'lift' | 'stairs' = 'walk',
  accessible = true,
  available = true,
): MapEdge => ({
  id: `${source}--${target}`,
  source,
  target,
  distance,
  accessible,
  available,
  transition,
});

export const MAP_EDGES: MapEdge[] = [
  // Ground floor corridors
  e('gf-entrance', 'gf-waiting', 12),
  e('gf-waiting', 'gf-registration', 18),
  e('gf-waiting', 'gf-emergency', 22),
  e('gf-waiting', 'gf-pharmacy', 34),
  e('gf-registration', 'gf-general-opd', 26),
  e('gf-registration', 'gf-help', 22),
  e('gf-help', 'gf-water', 18),
  e('gf-water', 'gf-toilet-acc', 20),
  e('gf-help', 'gf-stairs', 24),
  e('gf-stairs', 'gf-lift', 22),
  e('gf-lift', 'gf-toilet-acc', 26),
  e('gf-general-opd', 'gf-emergency', 24),
  e('gf-general-opd', 'gf-pharmacy', 30),
  // First floor corridors
  e('f1-lift', 'f1-stairs', 22),
  e('f1-lift', 'f1-lab', 26),
  e('f1-stairs', 'f1-blood', 24),
  e('f1-lab', 'f1-blood', 18),
  e('f1-blood', 'f1-radiology', 18),
  e('f1-radiology', 'f1-xray', 18),
  e('f1-xray', 'f1-report', 18),
  e('f1-xray', 'f1-waiting', 24),
  e('f1-report', 'f1-toilet', 20),
  // Second floor corridors
  e('f2-lift', 'f2-stairs', 22),
  e('f2-lift', 'f2-specialist', 24),
  e('f2-stairs', 'f2-specialist', 20),
  e('f2-specialist', 'f2-cardiology', 18),
  e('f2-cardiology', 'f2-ortho', 18),
  e('f2-ortho', 'f2-ent', 18),
  e('f2-specialist', 'f2-waiting', 22),
  e('f2-ortho', 'f2-followup', 24),
  // Vertical transitions
  e('gf-lift', 'f1-lift', 8, 'lift', true),
  e('f1-lift', 'f2-lift', 8, 'lift', true),
  e('gf-stairs', 'f1-stairs', 6, 'stairs', false),
  e('f1-stairs', 'f2-stairs', 6, 'stairs', false),
];

export const CHECKPOINTS: Checkpoint[] = [
  { id: 'cp-1', code: 'DISHA-GF-ENTRANCE', nodeId: 'gf-entrance', labelKey: 'facilities.entrance', label: 'Main entrance', floor: 0 },
  { id: 'cp-2', code: 'DISHA-GF-REGISTRATION', nodeId: 'gf-registration', labelKey: 'departments.registration', label: 'Registration', floor: 0 },
  { id: 'cp-3', code: 'DISHA-GF-OPD', nodeId: 'gf-general-opd', labelKey: 'departments.generalOpd', label: 'General OPD', floor: 0 },
  { id: 'cp-4', code: 'DISHA-GF-PHARMACY', nodeId: 'gf-pharmacy', labelKey: 'departments.pharmacy', label: 'Pharmacy', floor: 0 },
  { id: 'cp-5', code: 'DISHA-GF-HELP', nodeId: 'gf-help', labelKey: 'departments.helpDesk', label: 'Help desk', floor: 0 },
  { id: 'cp-6', code: 'DISHA-GF-LIFT', nodeId: 'gf-lift', labelKey: 'facilities.lift', label: 'Lift', floor: 0 },
  { id: 'cp-7', code: 'DISHA-F1-LAB', nodeId: 'f1-lab', labelKey: 'departments.lab', label: 'Pathology laboratory', floor: 1 },
  { id: 'cp-8', code: 'DISHA-F1-RADIOLOGY', nodeId: 'f1-radiology', labelKey: 'departments.radiology', label: 'Radiology', floor: 1 },
  { id: 'cp-9', code: 'DISHA-F1-REPORT', nodeId: 'f1-report', labelKey: 'departments.reportCollection', label: 'Report collection', floor: 1 },
  { id: 'cp-10', code: 'DISHA-F1-LIFT', nodeId: 'f1-lift', labelKey: 'facilities.lift', label: 'Lift', floor: 1 },
  { id: 'cp-11', code: 'DISHA-F2-SPECIALIST', nodeId: 'f2-specialist', labelKey: 'departments.specialistOpd', label: 'Specialist OPD', floor: 2 },
  { id: 'cp-12', code: 'DISHA-F2-CARDIOLOGY', nodeId: 'f2-cardiology', labelKey: 'departments.cardiology', label: 'Cardiology', floor: 2 },
  { id: 'cp-13', code: 'DISHA-F2-FOLLOWUP', nodeId: 'f2-followup', labelKey: 'departments.followup', label: 'Follow-up counter', floor: 2 },
  { id: 'cp-14', code: 'DISHA-F2-LIFT', nodeId: 'f2-lift', labelKey: 'facilities.lift', label: 'Lift', floor: 2 },
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    titleKey: 'announcements.registrationTitle',
    title: 'Registration hours',
    bodyKey: 'announcements.registrationBody',
    body: 'Registration counters open from 8:00 AM to 5:00 PM.',
    departmentId: 'dept-registration',
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ann-2',
    titleKey: 'announcements.wheelchairTitle',
    title: 'Wheelchair assistance',
    bodyKey: 'announcements.wheelchairBody',
    body: 'Wheelchair assistance is available at the help desk on the ground floor.',
    departmentId: null,
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ann-3',
    titleKey: 'announcements.pharmacyTitle',
    title: 'Pharmacy timings',
    bodyKey: 'announcements.pharmacyBody',
    body: 'The pharmacy closes at 6:00 PM. Please collect medicines before closing.',
    departmentId: 'dept-pharmacy',
    active: true,
    createdAt: new Date().toISOString(),
  },
];

export function nodeById(id: string): MapNode | undefined {
  return MAP_NODES.find((n) => n.id === id);
}

export function departmentById(id: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.id === id);
}

export function departmentByNode(nodeId: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.nodeId === nodeId);
}
