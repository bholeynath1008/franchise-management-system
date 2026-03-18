import { v4 as uuidv4 } from 'uuid';
import type {
  User, Franchisee, Location, SalesReport,
  Royalty, Task, Ticket, Announcement, ActivityLog
} from './types';

// ============================================================
// IN-MEMORY DATABASE
// ============================================================
export const db = {
  users: [] as User[],
  franchisees: [] as Franchisee[],
  locations: [] as Location[],
  salesReports: [] as SalesReport[],
  royalties: [] as Royalty[],
  tasks: [] as Task[],
  tickets: [] as Ticket[],
  announcements: [] as Announcement[],
  activityLog: [] as ActivityLog[],
};

// ============================================================
// SEED FUNCTION
// ============================================================
export function seedDatabase(): void {
  console.log('🌱 Seeding in-memory database...');

  // ---- USERS ----
  db.users = [
    { id: 'u1', email: 'admin@franchiseforge.com', password: 'admin123', name: 'Alexandra Chen', role: 'super_admin', avatarColor: 'blue', franchiseIds: null, locationIds: null, createdAt: '2020-01-01', isActive: true },
    { id: 'u2', email: 'ops@franchiseforge.com', password: 'ops123', name: 'Marcus Webb', role: 'franchisor_staff', avatarColor: 'purple', franchiseIds: null, locationIds: null, createdAt: '2020-03-15', isActive: true },
    { id: 'u3', email: 'support@franchiseforge.com', password: 'support123', name: 'Priya Sharma', role: 'franchisor_staff', avatarColor: 'cyan', franchiseIds: null, locationIds: null, createdAt: '2021-01-10', isActive: true },
    { id: 'u4', email: 'owner1@pizzapalace.com', password: 'owner123', name: 'Tony Ricci', role: 'franchisee_owner', avatarColor: 'amber', franchiseIds: ['f1'], locationIds: ['l1', 'l2', 'l3'], createdAt: '2021-03-15', isActive: true },
    { id: 'u5', email: 'owner2@burgerbarn.com', password: 'owner123', name: 'Sarah Kim', role: 'franchisee_owner', avatarColor: 'emerald', franchiseIds: ['f2'], locationIds: ['l4', 'l5'], createdAt: '2022-01-10', isActive: true },
    { id: 'u6', email: 'owner3@tacotime.com', password: 'owner123', name: 'Carlos Rivera', role: 'franchisee_owner', avatarColor: 'amber', franchiseIds: ['f3'], locationIds: ['l6', 'l7', 'l8'], createdAt: '2020-08-22', isActive: true },
    { id: 'u7', email: 'owner4@subshop.com', password: 'owner123', name: 'Janet Moore', role: 'franchisee_owner', avatarColor: 'blue', franchiseIds: ['f4'], locationIds: ['l9'], createdAt: '2022-06-05', isActive: true },
    { id: 'u11', email: 'owner5@noodlenation.com', password: 'owner123', name: 'Robert Park', role: 'franchisee_owner', avatarColor: 'purple', franchiseIds: ['f5'], locationIds: ['l10', 'l11', 'l12', 'l13', 'l14'], createdAt: '2019-11-30', isActive: true },
    { id: 'u12', email: 'owner6@wrapworld.com', password: 'owner123', name: 'Lisa Torres', role: 'franchisee_owner', avatarColor: 'emerald', franchiseIds: ['f6'], locationIds: ['l15', 'l16'], createdAt: '2023-02-14', isActive: true },
    { id: 'u13', email: 'owner7@wingzone.com', password: 'owner123', name: 'Mike Anderson', role: 'franchisee_owner', avatarColor: 'amber', franchiseIds: ['f7'], locationIds: ['l17', 'l18', 'l19', 'l20'], createdAt: '2021-09-01', isActive: false },
    { id: 'u14', email: 'owner8@smoothiestop.com', password: 'owner123', name: 'Emma Davis', role: 'franchisee_owner', avatarColor: 'blue', franchiseIds: ['f8'], locationIds: ['l21', 'l22'], createdAt: '2022-04-18', isActive: true },
    { id: 'u8', email: 'mgr1@pizzapalace.com', password: 'mgr123', name: 'Dave Logan', role: 'location_manager', avatarColor: 'purple', franchiseIds: ['f1'], locationIds: ['l1'], createdAt: '2021-04-01', isActive: true },
    { id: 'u9', email: 'mgr2@pizzapalace.com', password: 'mgr123', name: 'Amy Chen', role: 'location_manager', avatarColor: 'emerald', franchiseIds: ['f1'], locationIds: ['l2'], createdAt: '2021-05-15', isActive: true },
    { id: 'u10', email: 'mgr3@burgerbarn.com', password: 'mgr123', name: 'Jake Wilson', role: 'location_manager', avatarColor: 'blue', franchiseIds: ['f2'], locationIds: ['l4'], createdAt: '2022-02-01', isActive: true },
    { id: 'u15', email: 'mgr4@tacotime.com', password: 'mgr123', name: 'Rosa Diaz', role: 'location_manager', avatarColor: 'amber', franchiseIds: ['f3'], locationIds: ['l6'], createdAt: '2020-09-01', isActive: true },
  ];

  // ---- FRANCHISEES ----
  db.franchisees = [
    { id: 'f1', name: 'Pizza Palace Group', owner: 'Tony Ricci', ownerId: 'u4', status: 'active', plan: 'Premium', joinDate: '2021-03-15', locationCount: 3, complianceScore: 92, phone: '(212) 555-0101', address: '100 Broadway, New York, NY 10001', royaltyRate: 5.5 },
    { id: 'f2', name: 'Burger Barn Co.', owner: 'Sarah Kim', ownerId: 'u5', status: 'active', plan: 'Standard', joinDate: '2022-01-10', locationCount: 2, complianceScore: 78, phone: '(310) 555-0202', address: '200 Sunset Blvd, Los Angeles, CA 90028', royaltyRate: 6.0 },
    { id: 'f3', name: 'Taco Time LLC', owner: 'Carlos Rivera', ownerId: 'u6', status: 'active', plan: 'Premium', joinDate: '2020-08-22', locationCount: 3, complianceScore: 95, phone: '(512) 555-0303', address: '300 Congress Ave, Austin, TX 78701', royaltyRate: 5.5 },
    { id: 'f4', name: 'Sub Shop Inc.', owner: 'Janet Moore', ownerId: 'u7', status: 'warning', plan: 'Standard', joinDate: '2022-06-05', locationCount: 1, complianceScore: 61, phone: '(312) 555-0404', address: '400 Michigan Ave, Chicago, IL 60601', royaltyRate: 6.0 },
    { id: 'f5', name: 'Noodle Nation', owner: 'Robert Park', ownerId: 'u11', status: 'active', plan: 'Enterprise', joinDate: '2019-11-30', locationCount: 5, complianceScore: 88, phone: '(415) 555-0505', address: '500 Market St, San Francisco, CA 94105', royaltyRate: 5.0 },
    { id: 'f6', name: 'Wrap World', owner: 'Lisa Torres', ownerId: 'u12', status: 'active', plan: 'Standard', joinDate: '2023-02-14', locationCount: 2, complianceScore: 83, phone: '(305) 555-0606', address: '600 Biscayne Blvd, Miami, FL 33101', royaltyRate: 6.0 },
    { id: 'f7', name: 'Wing Zone HQ', owner: 'Mike Anderson', ownerId: 'u13', status: 'suspended', plan: 'Standard', joinDate: '2021-09-01', locationCount: 4, complianceScore: 45, phone: '(404) 555-0707', address: '700 Peachtree St, Atlanta, GA 30308', royaltyRate: 6.0 },
    { id: 'f8', name: 'Smoothie Stop', owner: 'Emma Davis', ownerId: 'u14', status: 'active', plan: 'Premium', joinDate: '2022-04-18', locationCount: 2, complianceScore: 97, phone: '(206) 555-0808', address: '800 Pike St, Seattle, WA 98101', royaltyRate: 5.5 },
  ];

  // ---- LOCATIONS ----
  db.locations = [
    { id: 'l1', name: 'Pizza Palace - Downtown', franchiseId: 'f1', franchiseName: 'Pizza Palace Group', city: 'New York', state: 'NY', address: '123 Main St, New York, NY 10001', manager: 'Dave Logan', managerId: 'u8', status: 'active', monthSales: 48200, phone: '(212) 555-1001', openedDate: '2021-04-01' },
    { id: 'l2', name: 'Pizza Palace - Midtown', franchiseId: 'f1', franchiseName: 'Pizza Palace Group', city: 'New York', state: 'NY', address: '456 5th Ave, New York, NY 10018', manager: 'Amy Chen', managerId: 'u9', status: 'active', monthSales: 52100, phone: '(212) 555-1002', openedDate: '2021-06-15' },
    { id: 'l3', name: 'Pizza Palace - Brooklyn', franchiseId: 'f1', franchiseName: 'Pizza Palace Group', city: 'Brooklyn', state: 'NY', address: '789 Atlantic Ave, Brooklyn, NY 11201', manager: 'Pat Silva', managerId: 'u16', status: 'active', monthSales: 39800, phone: '(718) 555-1003', openedDate: '2022-01-10' },
    { id: 'l4', name: 'Burger Barn - Westside', franchiseId: 'f2', franchiseName: 'Burger Barn Co.', city: 'Los Angeles', state: 'CA', address: '321 Wilshire Blvd, LA, CA 90010', manager: 'Jake Wilson', managerId: 'u10', status: 'active', monthSales: 61400, phone: '(310) 555-2001', openedDate: '2022-02-01' },
    { id: 'l5', name: 'Burger Barn - Valley', franchiseId: 'f2', franchiseName: 'Burger Barn Co.', city: 'Los Angeles', state: 'CA', address: '654 Ventura Blvd, LA, CA 91604', manager: 'Sam Park', managerId: 'u17', status: 'active', monthSales: 44300, phone: '(818) 555-2002', openedDate: '2022-05-20' },
    { id: 'l6', name: 'Taco Time - Austin Central', franchiseId: 'f3', franchiseName: 'Taco Time LLC', city: 'Austin', state: 'TX', address: '111 6th St, Austin, TX 78701', manager: 'Rosa Diaz', managerId: 'u15', status: 'active', monthSales: 38700, phone: '(512) 555-3001', openedDate: '2020-09-01' },
    { id: 'l7', name: 'Taco Time - South Lamar', franchiseId: 'f3', franchiseName: 'Taco Time LLC', city: 'Austin', state: 'TX', address: '222 S Lamar Blvd, Austin, TX 78704', manager: 'Juan Perez', managerId: 'u18', status: 'active', monthSales: 42500, phone: '(512) 555-3002', openedDate: '2021-03-15' },
    { id: 'l8', name: 'Taco Time - Round Rock', franchiseId: 'f3', franchiseName: 'Taco Time LLC', city: 'Round Rock', state: 'TX', address: '333 University Blvd, Round Rock, TX 78665', manager: 'Ana Cruz', managerId: 'u19', status: 'active', monthSales: 31200, phone: '(512) 555-3003', openedDate: '2021-08-01' },
    { id: 'l9', name: 'Sub Shop - Chicago Loop', franchiseId: 'f4', franchiseName: 'Sub Shop Inc.', city: 'Chicago', state: 'IL', address: '444 State St, Chicago, IL 60605', manager: 'Tom Brady', managerId: 'u20', status: 'active', monthSales: 29800, phone: '(312) 555-4001', openedDate: '2022-07-01' },
    { id: 'l10', name: 'Noodle Nation - Union Square', franchiseId: 'f5', franchiseName: 'Noodle Nation', city: 'San Francisco', state: 'CA', address: '555 Market St, SF, CA 94105', manager: 'Kevin Lee', managerId: 'u21', status: 'active', monthSales: 71200, phone: '(415) 555-5001', openedDate: '2020-01-15' },
    { id: 'l11', name: 'Noodle Nation - Mission', franchiseId: 'f5', franchiseName: 'Noodle Nation', city: 'San Francisco', state: 'CA', address: '666 Valencia St, SF, CA 94110', manager: 'Julie Wang', managerId: 'u22', status: 'active', monthSales: 58900, phone: '(415) 555-5002', openedDate: '2020-04-01' },
    { id: 'l21', name: 'Smoothie Stop - Capitol Hill', franchiseId: 'f8', franchiseName: 'Smoothie Stop', city: 'Seattle', state: 'WA', address: '888 Broadway E, Seattle, WA 98102', manager: 'Nina Patel', managerId: 'u23', status: 'active', monthSales: 34500, phone: '(206) 555-8001', openedDate: '2022-05-01' },
    { id: 'l22', name: 'Smoothie Stop - Fremont', franchiseId: 'f8', franchiseName: 'Smoothie Stop', city: 'Seattle', state: 'WA', address: '999 Fremont Ave N, Seattle, WA 98103', manager: 'Chris Hong', managerId: 'u24', status: 'active', monthSales: 29100, phone: '(206) 555-8002', openedDate: '2022-09-15' },
  ];

  // ---- SALES REPORTS (60+) ----
  const salesBase = [
    { franchiseId: 'f1', locationId: 'l1', base: 46000 },
    { franchiseId: 'f1', locationId: 'l2', base: 51000 },
    { franchiseId: 'f1', locationId: 'l3', base: 38000 },
    { franchiseId: 'f2', locationId: 'l4', base: 60000 },
    { franchiseId: 'f2', locationId: 'l5', base: 43000 },
    { franchiseId: 'f3', locationId: 'l6', base: 37000 },
    { franchiseId: 'f3', locationId: 'l7', base: 41000 },
    { franchiseId: 'f3', locationId: 'l8', base: 30000 },
    { franchiseId: 'f4', locationId: 'l9', base: 28000 },
    { franchiseId: 'f5', locationId: 'l10', base: 70000 },
    { franchiseId: 'f8', locationId: 'l21', base: 33000 },
  ];
  const months = ['Nov 2024', 'Dec 2024', 'Jan 2025', 'Feb 2025', 'Mar 2025', 'Apr 2025'];
  let srId = 1;
  for (const s of salesBase) {
    for (let mi = 0; mi < months.length; mi++) {
      const variance = 0.85 + Math.random() * 0.3;
      const gross = Math.round(s.base * variance);
      const net = Math.round(gross * 0.97);
      const royaltyRate = db.franchisees.find(f => f.id === s.franchiseId)?.royaltyRate ?? 6;
      const royaltyDue = Math.round(net * royaltyRate / 100);
      const isRecent = mi >= 4;
      db.salesReports.push({
        id: `s${srId++}`,
        franchiseId: s.franchiseId,
        locationId: s.locationId,
        month: months[mi],
        grossSales: gross,
        netSales: net,
        royaltyDue,
        status: isRecent ? (Math.random() > 0.4 ? 'submitted' : 'pending') : 'approved',
        submittedAt: isRecent && Math.random() > 0.4 ? `2025-0${4 + mi}-28` : (mi < 4 ? `2024-${11 + mi}-30` : null),
        submittedBy: s.franchiseId === 'f1' ? 'u4' : s.franchiseId === 'f2' ? 'u5' : 'u6',
        attachmentUrl: `https://mock-storage.franchiseforge.dev/sales/${s.locationId}_${months[mi].replace(' ', '_')}.pdf`,
        notes: '',
      });
    }
  }

  // ---- ROYALTIES (30+) ----
  const royaltyPeriods = ['Q2 2024', 'Q3 2024', 'Q4 2024', 'Q1 2025'];
  let rId = 1;
  for (const f of db.franchisees) {
    for (let pi = 0; pi < royaltyPeriods.length; pi++) {
      const period = royaltyPeriods[pi];
      const isLatest = pi === royaltyPeriods.length - 1;
      const baseAmount = f.locationCount * 18000 + Math.round(Math.random() * 8000);
      let status: 'paid' | 'pending' | 'overdue' = 'paid';
      if (isLatest) {
        if (f.status === 'suspended') status = 'overdue';
        else if (f.status === 'warning') status = 'overdue';
        else if (Math.random() > 0.7) status = 'pending';
      }
      db.royalties.push({
        id: `r${rId++}`,
        franchiseId: f.id,
        franchiseName: f.name,
        period,
        amountDue: baseAmount,
        amountPaid: status === 'paid' ? baseAmount : status === 'pending' ? 0 : 0,
        status,
        dueDate: pi === 0 ? '2024-07-15' : pi === 1 ? '2024-10-15' : pi === 2 ? '2025-01-15' : '2025-04-15',
        paidDate: status === 'paid' ? (pi === 0 ? '2024-07-10' : pi === 1 ? '2024-10-12' : pi === 2 ? '2025-01-08' : '2025-04-10') : null,
        notes: status === 'overdue' ? 'Payment overdue — reminder sent.' : '',
      });
    }
  }

  // ---- TASKS (80+) ----
  const taskTemplates = [
    { title: 'Complete Q1 Food Safety Audit', desc: 'Annual food safety inspection required by HQ. Submit signed forms.', priority: 'high' as const, days: 15 },
    { title: 'Update Menu Pricing — Spring 2025', desc: 'Roll out new pricing per HQ directive #2025-MP-04.', priority: 'medium' as const, days: -10 },
    { title: 'Staff Training — Food Allergen Module', desc: 'All staff must complete Module 7 online training by deadline.', priority: 'high' as const, days: 10 },
    { title: 'Quarterly Equipment Inspection', desc: 'Submit photos of all kitchen equipment. Use template in docs.', priority: 'medium' as const, days: 20 },
    { title: 'POS System Update v4.2', desc: 'Update all POS terminals to new firmware. See tech bulletin.', priority: 'medium' as const, days: 25 },
    { title: 'Health Code Compliance Check', desc: 'Post compliance certificate in visible location near entrance.', priority: 'high' as const, days: -5 },
    { title: 'Employee Handbook Acknowledgment', desc: 'All managers must sign the updated 2025 employee handbook.', priority: 'low' as const, days: 30 },
    { title: 'Deep Clean Kitchen — Monthly', desc: 'Full kitchen deep clean with photographic evidence. Follow protocol.', priority: 'high' as const, days: 5 },
    { title: 'Submit Monthly Sales Report', desc: 'Upload sales data with proof of purchase for the period.', priority: 'medium' as const, days: 12 },
    { title: 'Review Royalty Invoice', desc: 'Confirm royalty invoice figures match your records.', priority: 'medium' as const, days: 8 },
    { title: 'Brand Standards Visual Audit', desc: 'Photograph signage, uniforms, and menu boards for HQ review.', priority: 'low' as const, days: 35 },
    { title: 'Fire Safety Equipment Check', desc: 'Test fire extinguishers and submit inspection log.', priority: 'high' as const, days: 18 },
    { title: 'Customer Satisfaction Survey Distribution', desc: 'Hand out survey cards per HQ instructions this month.', priority: 'low' as const, days: 28 },
    { title: 'Waste Management Log Update', desc: 'Submit monthly waste management report to compliance portal.', priority: 'medium' as const, days: 14 },
    { title: 'Royalty Overdue — Follow Up', desc: 'Q1 payment overdue. Contact franchisee immediately.', priority: 'high' as const, days: 2 },
  ];

  let tId = 1;
  const franchiseIds = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f8'];
  const locationIds = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l9', 'l10', 'l21'];
  const statuses: Array<'pending' | 'in_progress' | 'completed'> = ['pending', 'in_progress', 'completed'];

  // Global tasks
  for (let i = 0; i < 5; i++) {
    const tmpl = taskTemplates[i % taskTemplates.length];
    const daysOffset = tmpl.days;
    const due = new Date(Date.now() + daysOffset * 86400000).toISOString().split('T')[0];
    db.tasks.push({
      id: `t${tId++}`,
      title: tmpl.title,
      description: tmpl.desc,
      assignedTo: 'all',
      assignedType: 'global',
      assignedToName: 'All Franchisees',
      priority: tmpl.priority,
      status: statuses[tId % 3],
      dueDate: due,
      createdBy: 'u1',
      createdAt: '2025-04-01',
      completedAt: statuses[tId % 3] === 'completed' ? '2025-04-20' : null,
      completedBy: statuses[tId % 3] === 'completed' ? 'u2' : null,
      photoProofUrl: null,
    });
  }

  // Per-franchisee tasks
  for (const fid of franchiseIds) {
    for (let i = 0; i < 5; i++) {
      const tmpl = taskTemplates[(tId + i) % taskTemplates.length];
      const daysOffset = tmpl.days + (i * 3);
      const due = new Date(Date.now() + daysOffset * 86400000).toISOString().split('T')[0];
      const st = statuses[(tId + i) % 3];
      db.tasks.push({
        id: `t${tId++}`,
        title: tmpl.title,
        description: tmpl.desc,
        assignedTo: fid,
        assignedType: 'franchisee',
        assignedToName: db.franchisees.find(f => f.id === fid)?.name ?? fid,
        priority: tmpl.priority,
        status: st,
        dueDate: due,
        createdBy: ['u1', 'u2', 'u3'][tId % 3],
        createdAt: '2025-03-15',
        completedAt: st === 'completed' ? '2025-04-15' : null,
        completedBy: st === 'completed' ? 'u4' : null,
        photoProofUrl: st === 'completed' ? `https://mock-storage.franchiseforge.dev/proofs/task_${tId}.jpg` : null,
      });
    }
  }

  // Per-location tasks
  for (const lid of locationIds) {
    for (let i = 0; i < 4; i++) {
      const tmpl = taskTemplates[(tId + i + 3) % taskTemplates.length];
      const daysOffset = tmpl.days + i * 2;
      const due = new Date(Date.now() + daysOffset * 86400000).toISOString().split('T')[0];
      const loc = db.locations.find(l => l.id === lid);
      const st = statuses[(tId + i) % 3];
      db.tasks.push({
        id: `t${tId++}`,
        title: tmpl.title,
        description: tmpl.desc,
        assignedTo: lid,
        assignedType: 'location',
        assignedToName: loc?.name ?? lid,
        priority: tmpl.priority,
        status: st,
        dueDate: due,
        createdBy: ['u1', 'u2', 'u3'][tId % 3],
        createdAt: '2025-04-01',
        completedAt: st === 'completed' ? '2025-04-25' : null,
        completedBy: st === 'completed' ? 'u8' : null,
        photoProofUrl: st === 'completed' ? `https://mock-storage.franchiseforge.dev/proofs/loc_${tId}.jpg` : null,
      });
    }
  }

  // ---- TICKETS (45+) ----
  const ticketTemplates = [
    { title: 'POS System Freezing Randomly', desc: 'POS freezes every few hours requiring hard restart. Affects sales during peak times. Need urgent resolution.', priority: 'high' as const },
    { title: 'Royalty Payment Portal Error 502', desc: 'Cannot login to payment portal — getting 502 bad gateway error since yesterday morning.', priority: 'high' as const },
    { title: 'Training Video Links Broken', desc: 'Module 3 and 4 links return 404. Staff cannot complete mandatory training. Deadline approaching.', priority: 'medium' as const },
    { title: 'Question on New Royalty Rate Calculation', desc: 'The Q2 invoice shows different rate than contract. Requesting clarification before payment.', priority: 'low' as const },
    { title: 'Walk-In Cooler Malfunction', desc: 'Refrigerator unit temperature rising above safe levels. Food safety risk. Need repair technician.', priority: 'high' as const },
    { title: 'Digital Menu Board Wrong Prices', desc: 'After last night\'s update the menu board shows old prices. Causing customer confusion at counter.', priority: 'medium' as const },
    { title: 'Staff Uniform Order — No Delivery Confirmation', desc: 'Order placed 3 weeks ago. No tracking number, no delivery. Staff starting without proper uniforms.', priority: 'low' as const },
    { title: 'HQ Mobile App Login Issues', desc: 'App shows "unauthorized" error after the recent update. Cannot submit reports from mobile.', priority: 'medium' as const },
    { title: 'Insurance Certificate Expired Notice', desc: 'Received automated notice about expiring insurance. Renewal submitted — need confirmation.', priority: 'high' as const },
    { title: 'Delivery Platform Integration Down', desc: 'Third-party delivery app not syncing with POS since Wednesday. Missing orders.', priority: 'high' as const },
    { title: 'Request for Extended Royalty Payment Terms', desc: 'Due to renovation closure, requesting 30-day extension on Q1 royalty payment.', priority: 'medium' as const },
    { title: 'Ingredient Supplier Change Approval', desc: 'Local supplier offers better rates. Requesting HQ approval to switch per contract clause 4.2.', priority: 'low' as const },
  ];

  const ticketFranchises = [
    { franchiseId: 'f1', locationId: 'l1', createdBy: 'u8', createdByName: 'Dave Logan' },
    { franchiseId: 'f1', locationId: 'l2', createdBy: 'u9', createdByName: 'Amy Chen' },
    { franchiseId: 'f1', locationId: null, createdBy: 'u4', createdByName: 'Tony Ricci' },
    { franchiseId: 'f2', locationId: 'l4', createdBy: 'u10', createdByName: 'Jake Wilson' },
    { franchiseId: 'f2', locationId: null, createdBy: 'u5', createdByName: 'Sarah Kim' },
    { franchiseId: 'f3', locationId: 'l6', createdBy: 'u15', createdByName: 'Rosa Diaz' },
    { franchiseId: 'f3', locationId: null, createdBy: 'u6', createdByName: 'Carlos Rivera' },
    { franchiseId: 'f4', locationId: null, createdBy: 'u7', createdByName: 'Janet Moore' },
    { franchiseId: 'f5', locationId: null, createdBy: 'u11', createdByName: 'Robert Park' },
  ];

  const ticketStatuses: Array<'open' | 'in_progress' | 'resolved'> = ['open', 'in_progress', 'resolved'];
  let tkId = 1;
  for (const tf of ticketFranchises) {
    for (let i = 0; i < 5; i++) {
      const tmpl = ticketTemplates[(tkId + i) % ticketTemplates.length];
      const st = ticketStatuses[(tkId + i) % 3];
      const assigned = st !== 'open' ? (tkId % 2 === 0 ? 'u2' : 'u3') : null;
      db.tickets.push({
        id: `tk${tkId++}`,
        title: tmpl.title,
        description: tmpl.desc,
        franchiseId: tf.franchiseId,
        locationId: tf.locationId,
        priority: tmpl.priority,
        status: st,
        createdBy: tf.createdBy,
        createdByName: tf.createdByName,
        createdAt: `2025-0${3 + (tkId % 3)}-${String(1 + (tkId % 28)).padStart(2, '0')}`,
        assignedTo: assigned,
        assignedToName: assigned === 'u2' ? 'Marcus Webb' : assigned === 'u3' ? 'Priya Sharma' : null,
        resolvedAt: st === 'resolved' ? '2025-05-10' : null,
        replies: st !== 'open' ? [
          { id: `rep_${tkId}`, authorId: 'u2', authorName: 'Marcus Webb', body: 'Thank you for reporting this. We are investigating and will update you shortly.', createdAt: `2025-0${3 + (tkId % 2)}-15` }
        ] : [],
      });
    }
  }

  // ---- ANNOUNCEMENTS (10+) ----
  db.announcements = [
    { id: 'a1', title: 'Q2 2025 Royalty Rate Update', body: 'Effective July 1, 2025, the standard royalty rate will adjust to 6% of net sales. Premium franchisees remain at 5.5%. Enterprise tier remains at 5.0%. Full policy document is now available in the Documents section. Please review all changes and contact your assigned HQ rep with questions before June 15.', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-05-01', audience: 'all', priority: 'high', pinned: true },
    { id: 'a2', title: 'New Training Portal Launching June 1', body: 'FranchiseForge is launching an upgraded training portal with video courses, quizzes, and certifications. All managers should complete profile migration by May 31. Detailed migration guide is in the Documents section. Contact support@franchiseforge.com for assistance.', sentBy: 'u2', sentByName: 'Marcus Webb', sentAt: '2025-04-28', audience: 'managers', priority: 'medium', pinned: false },
    { id: 'a3', title: 'Summer Limited-Time Menu Items — Approved', body: 'The summer LTO (Limited Time Offer) menu items are now approved and assets are available in the Brand Resources section. Launch window is June 1 through August 31. All marketing materials must comply with brand standards. Social media assets are pre-approved for use.', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-04-25', audience: 'all', priority: 'low', pinned: false },
    { id: 'a4', title: 'Scheduled System Maintenance — May 25', body: 'FranchiseForge HQ platform will be under maintenance from 2:00 AM to 4:00 AM EST on May 25, 2025. The portal will be temporarily unavailable. No action required. Please plan accordingly and submit any urgent reports before the maintenance window.', sentBy: 'u3', sentByName: 'Priya Sharma', sentAt: '2025-05-20', audience: 'all', priority: 'medium', pinned: false },
    { id: 'a5', title: 'Q1 2025 Compliance Documentation Deadline', body: 'All franchisees must submit complete Q1 2025 compliance documentation by May 31. Required items: (1) Food Safety Audit form, (2) Equipment inspection photos, (3) Staff training completion certificates. Non-compliance will trigger a formal review process per your franchise agreement Section 12.4.', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-05-15', audience: 'all', priority: 'high', pinned: true },
    { id: 'a6', title: 'New Franchisee Onboarding Welcome — Wrap World', body: 'Please join us in welcoming Wrap World (Lisa Torres) to the FranchiseForge family! Wrap World launched two locations in Miami, FL in February 2023. HQ support team will be available for onboarding assistance throughout Q2. Welcome aboard!', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-03-01', audience: 'all', priority: 'low', pinned: false },
    { id: 'a7', title: 'Updated Brand Standards Guide v3.0', body: 'Brand Standards Guide version 3.0 is now available in the Documents section. Key updates include refreshed color palette specifications, updated digital signage requirements, and new uniform standards effective Q3 2025. All franchisees are required to implement changes by August 1.', sentBy: 'u2', sentByName: 'Marcus Webb', sentAt: '2025-04-10', audience: 'all', priority: 'medium', pinned: false },
    { id: 'a8', title: 'Vendor Approved Supplier List Updated', body: 'The approved vendor and supplier list has been updated for 2025. New approved suppliers have been added in the packaging and produce categories. Reminder: all franchisees must source ingredients from the approved list per franchise agreement. Updated list available in the Operations Manual.', sentBy: 'u3', sentByName: 'Priya Sharma', sentAt: '2025-04-05', audience: 'owners', priority: 'medium', pinned: false },
    { id: 'a9', title: 'Wing Zone HQ Account Review Notice', body: 'Following multiple compliance failures and royalty non-payment, Wing Zone HQ has been placed under formal account review. Operations are currently suspended pending resolution. Franchisees in similar situations should contact HQ immediately to avoid escalation.', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-03-20', audience: 'all', priority: 'high', pinned: false },
    { id: 'a10', title: 'Annual Franchisee Summit — Save the Date', body: 'Mark your calendars for the FranchiseForge Annual Franchisee Summit: September 18-20, 2025 in Nashville, TN. This year\'s theme is "Scale with Confidence." All franchisee owners are expected to attend. Registration details coming in July.', sentBy: 'u1', sentByName: 'Alexandra Chen', sentAt: '2025-04-18', audience: 'owners', priority: 'medium', pinned: false },
  ];

  // ---- ACTIVITY LOG ----
  db.activityLog = [
    { id: 'al1', action: 'Sales report submitted', actor: 'Tony Ricci', actorId: 'u4', target: 'Pizza Palace - Downtown — Apr 2025', targetId: 's1', entityType: 'sales_report', franchiseId: 'f1', timestamp: new Date(Date.now() - 2 * 3600000).toISOString() },
    { id: 'al2', action: 'Support ticket opened', actor: 'Sarah Kim', actorId: 'u5', target: 'Royalty Payment Portal Error 502', targetId: 'tk2', entityType: 'ticket', franchiseId: 'f2', timestamp: new Date(Date.now() - 4 * 3600000).toISOString() },
    { id: 'al3', action: 'Task marked complete', actor: 'Jake Wilson', actorId: 'u10', target: 'Health Code Compliance Check', targetId: 't7', entityType: 'task', franchiseId: 'f2', timestamp: new Date(Date.now() - 24 * 3600000).toISOString() },
    { id: 'al4', action: 'Announcement broadcast', actor: 'Alexandra Chen', actorId: 'u1', target: 'Q2 2025 Royalty Rate Update', targetId: 'a1', entityType: 'announcement', franchiseId: null, timestamp: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 'al5', action: 'Royalty payment recorded', actor: 'System', actorId: 'system', target: 'Pizza Palace Group — Q1 2025', targetId: 'r1', entityType: 'royalty', franchiseId: 'f1', timestamp: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: 'al6', action: 'New franchisee created', actor: 'Alexandra Chen', actorId: 'u1', target: 'Wrap World', targetId: 'f6', entityType: 'franchisee', franchiseId: 'f6', timestamp: new Date(Date.now() - 60 * 86400000).toISOString() },
    { id: 'al7', action: 'Ticket resolved', actor: 'Marcus Webb', actorId: 'u2', target: 'Training Video Links Broken', targetId: 'tk3', entityType: 'ticket', franchiseId: 'f3', timestamp: new Date(Date.now() - 12 * 86400000).toISOString() },
    { id: 'al8', action: 'Sales report approved', actor: 'Priya Sharma', actorId: 'u3', target: 'Burger Barn - Westside — Mar 2025', targetId: 's6', entityType: 'sales_report', franchiseId: 'f2', timestamp: new Date(Date.now() - 8 * 86400000).toISOString() },
    { id: 'al9', action: 'Account suspended', actor: 'Alexandra Chen', actorId: 'u1', target: 'Wing Zone HQ', targetId: 'f7', entityType: 'franchisee', franchiseId: 'f7', timestamp: new Date(Date.now() - 20 * 86400000).toISOString() },
    { id: 'al10', action: 'Task assigned', actor: 'Marcus Webb', actorId: 'u2', target: 'Staff Training — Food Allergen Module → l1', targetId: 't3', entityType: 'task', franchiseId: 'f1', timestamp: new Date(Date.now() - 3 * 86400000).toISOString() },
  ];

  console.log(`✅ Seeded: ${db.users.length} users, ${db.franchisees.length} franchisees, ${db.locations.length} locations`);
  console.log(`✅ Seeded: ${db.salesReports.length} sales reports, ${db.royalties.length} royalties`);
  console.log(`✅ Seeded: ${db.tasks.length} tasks, ${db.tickets.length} tickets, ${db.announcements.length} announcements`);
}
