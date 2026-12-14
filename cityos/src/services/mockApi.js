// Mock REST-style Async API Service Layer
// Simulates real backend endpoints with async Promises, latency, and localStorage persistence.

const DEFAULT_DELAY_MS = 450;

const delay = (ms = DEFAULT_DELAY_MS) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Safe localStorage read/write helpers
const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted modes
  }
};

// ── Seed Datasets ──────────────────────────────────────────────────────────────

const MOCK_USERS = [
  { id: 1, email: 'admin@cityos.gov',  password: 'admin123',   role: 'admin',   name: 'Raghav Sharma' },
  { id: 2, email: 'citizen@delhi.in',  password: 'citizen123', role: 'citizen', name: 'Delhi Citizen' },
];

const SEED_ISSUES = [
  { id: '#1042', title: 'Pothole on Main Street',      location: 'Downtown Sector 4',     status: 'Open',        time: '2 hours ago', reportedBy: 'citizen' },
  { id: '#1041', title: 'Traffic Light Malfunction',   location: 'Airport Road Crossing', status: 'In Progress', time: '5 hours ago', reportedBy: 'citizen' },
  { id: '#1040', title: 'Water Pipe Burst',            location: 'Residential Area 2',    status: 'Resolved',    time: '1 day ago',   reportedBy: 'citizen' },
  { id: '#1039', title: 'Street Light Not Working',    location: 'Sector 12 Market',      status: 'Open',        time: '2 days ago',  reportedBy: 'citizen' },
  { id: '#1038', title: 'Garbage Not Collected',       location: 'Colony Block B',        status: 'Resolved',    time: '3 days ago',  reportedBy: 'citizen' },
];

const SEED_PARKING_SPOTS = [
  { id: 'A1', status: 'occupied' },
  { id: 'A2', status: 'available' },
  { id: 'A3', status: 'occupied' },
  { id: 'A4', status: 'available' },
  { id: 'B1', status: 'available' },
  { id: 'B2', status: 'occupied' },
  { id: 'B3', status: 'available' },
  { id: 'B4', status: 'available' },
  { id: 'C1', status: 'occupied' },
  { id: 'C2', status: 'occupied' },
  { id: 'C3', status: 'occupied' },
  { id: 'C4', status: 'available' },
];

const SEED_TRAFFIC_POINTS = [
  { name: 'Connaught Place',      coords: [28.6315, 77.2167], status: 'Moderate', color: '#F59E0B', desc: 'Rush hour traffic — expect 15 min delay.'    },
  { name: 'Airport Road (NH-48)', coords: [28.5562, 77.1000], status: 'Heavy',    color: '#EF4444', desc: 'Heavy congestion — 40+ min delay expected.'   },
  { name: 'Laxmi Nagar',          coords: [28.6310, 77.2771], status: 'Heavy',    color: '#EF4444', desc: 'Peak hour jam near Metro Gate.'               },
  { name: 'Karol Bagh',           coords: [28.6517, 77.1909], status: 'Moderate', color: '#F59E0B', desc: 'Moderate traffic near market area.'            },
  { name: 'Rohini Sector 3',      coords: [28.7350, 77.1100], status: 'Normal',   color: '#22C55E', desc: 'Traffic flowing smoothly.'                     },
  { name: 'Dwarka Sector 10',     coords: [28.5733, 77.0511], status: 'Normal',   color: '#22C55E', desc: 'Clear roads, no congestion.'                  },
  { name: 'Saket',                coords: [28.5244, 77.2066], status: 'Moderate', color: '#F59E0B', desc: 'Mall traffic — moderate congestion.'           },
  { name: 'Chandni Chowk',        coords: [28.6508, 77.2311], status: 'Heavy',    color: '#EF4444', desc: 'Market area — very heavy traffic.'            },
  { name: 'Janakpuri West',       coords: [28.6265, 77.0809], status: 'Normal',   color: '#22C55E', desc: 'Smooth traffic flow.'                          },
  { name: 'Noida Sector 18',      coords: [28.5706, 77.3219], status: 'Heavy',    color: '#EF4444', desc: 'DND flyway congested — heavy delay.'           },
  { name: 'Pitampura',            coords: [28.7041, 77.1490], status: 'Moderate', color: '#F59E0B', desc: 'Moderate traffic near TV Tower Chowk.'         },
  { name: 'Dhaula Kuan',          coords: [28.5952, 77.1685], status: 'Heavy',    color: '#EF4444', desc: 'Heavy traffic — multiple routes merging here.' },
];

const SEED_ELECTRICITY_ZONES = [
  { id: 'Z1', name: 'North Delhi',   area: 'Rohini, Pitampura, Shalimar Bagh',       status: 'Normal',      load: 72, lastUpdated: '2 min ago'  },
  { id: 'Z2', name: 'South Delhi',   area: 'Saket, Vasant Kunj, Mehrauli',           status: 'Fluctuating', load: 89, lastUpdated: '5 min ago'  },
  { id: 'Z3', name: 'East Delhi',    area: 'Preet Vihar, Mayur Vihar, Laxmi Nagar',  status: 'Outage',      load: 0,  lastUpdated: '12 min ago' },
  { id: 'Z4', name: 'West Delhi',    area: 'Janakpuri, Dwarka, Uttam Nagar',         status: 'Normal',      load: 65, lastUpdated: '1 min ago'  },
  { id: 'Z5', name: 'Central Delhi', area: 'Connaught Place, Karol Bagh',            status: 'Normal',      load: 58, lastUpdated: '3 min ago'  },
  { id: 'Z6', name: 'NCR — Noida',   area: 'Sector 18, 62, Greater Noida',           status: 'Fluctuating', load: 91, lastUpdated: '8 min ago'  },
];

const SEED_ACCIDENTS = [
  { id: 1, location: 'NH-48, Mahipalpur',            coords: [28.5562, 77.1000], severity: 'Major', time: '08:30 AM', vehicles: 3, injured: 5 },
  { id: 2, location: 'Ring Road, Dhaula Kuan',        coords: [28.5952, 77.1685], severity: 'Minor', time: '09:15 AM', vehicles: 2, injured: 1 },
  { id: 3, location: 'Connaught Place, Inner Circle', coords: [28.6315, 77.2167], severity: 'Minor', time: '10:45 AM', vehicles: 2, injured: 0 },
  { id: 4, location: 'Laxmi Nagar Metro Gate 1',      coords: [28.6310, 77.2771], severity: 'Major', time: '07:00 AM', vehicles: 4, injured: 8 },
  { id: 5, location: 'Dwarka Sector 10 Crossing',     coords: [28.5733, 77.0511], severity: 'Minor', time: '11:20 AM', vehicles: 2, injured: 2 },
];

const SEED_BUSES = [
  { id: 'DL-001', route: '101', from: 'ISBT Kashmere Gate', to: 'Dwarka Sector 21',  status: 'On Time',   delay: 0,  passengers: 42, driver: 'Ram Singh'     },
  { id: 'DL-002', route: '203', from: 'Nehru Place',        to: 'Connaught Place',   status: 'Delayed',   delay: 12, passengers: 67, driver: 'Suresh Kumar'  },
  { id: 'DL-003', route: '305', from: 'Anand Vihar',        to: 'Gurgaon Cyber Hub', status: 'On Time',   delay: 0,  passengers: 28, driver: 'Mohan Lal'     },
  { id: 'DL-004', route: '422', from: 'Saket',              to: 'Old Delhi Rly Stn', status: 'Cancelled', delay: 0,  passengers: 0,  driver: 'N/A'           },
  { id: 'DL-005', route: '510', from: 'Rohini Sector 3',    to: 'Lajpat Nagar',      status: 'Delayed',   delay: 8,  passengers: 55, driver: 'Vijay Sharma'  },
  { id: 'DL-006', route: '611', from: 'Dwarka',             to: 'Noida City Centre', status: 'On Time',   delay: 0,  passengers: 39, driver: 'Anil Yadav'    },
  { id: 'DL-007', route: '702', from: 'Shahdara',           to: 'Uttam Nagar',       status: 'On Time',   delay: 0,  passengers: 21, driver: 'Deepak Gupta'  },
  { id: 'DL-008', route: '815', from: 'Janakpuri',          to: 'Chandni Chowk',     status: 'Delayed',   delay: 20, passengers: 74, driver: 'Prakash Singh' },
];

const SEED_TRAFFIC_CHART = [
  { time: '00:00', traffic: 30 },
  { time: '04:00', traffic: 20 },
  { time: '08:00', traffic: 85 },
  { time: '12:00', traffic: 70 },
  { time: '16:00', traffic: 90 },
  { time: '20:00', traffic: 50 },
  { time: '24:00', traffic: 30 },
];

// ── Mock API Endpoints ─────────────────────────────────────────────────────────

export const api = {
  auth: {
    // POST /api/auth/login
    async login(email, password) {
      await delay(600);
      const found = MOCK_USERS.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
      );
      if (!found) {
        throw new Error('Invalid email or password.');
      }
      return {
        id: found.id,
        email: found.email,
        role: found.role,
        name: found.name,
        token: `mock-jwt-${found.role}-${Date.now()}`,
      };
    },
  },

  dashboard: {
    // GET /api/dashboard/overview
    async getOverview() {
      await delay(450);
      const issues = readStore('cityos_issues', SEED_ISSUES);
      const pendingIssues = issues.filter((i) => i.status !== 'Resolved').length;
      const zones = readStore('cityos_electricity', SEED_ELECTRICITY_ZONES);
      const healthyZones = zones.filter((z) => z.status !== 'Outage').length;
      const gridHealth = Math.round((healthyZones / zones.length) * 100);

      return {
        trafficStatus: 'Moderate',
        gridHealth,
        pendingIssues,
        trafficChart: SEED_TRAFFIC_CHART,
      };
    },
  },

  traffic: {
    // GET /api/traffic/points
    async getPoints() {
      await delay(450);
      return SEED_TRAFFIC_POINTS.map((p) => ({ ...p }));
    },
  },

  parking: {
    // GET /api/parking/spots
    async getSpots() {
      await delay(400);
      return readStore('cityos_parking', SEED_PARKING_SPOTS);
    },

    // PATCH /api/parking/spots/:id
    async toggleSpot(id, userRole) {
      await delay(200);
      if (userRole !== 'citizen') {
        throw new Error('Sirf Citizen parking spot select ya release kar sakte hain.');
      }
      const spots = readStore('cityos_parking', SEED_PARKING_SPOTS);
      const updated = spots.map((spot) =>
        spot.id === id
          ? { ...spot, status: spot.status === 'available' ? 'occupied' : 'available' }
          : spot
      );
      writeStore('cityos_parking', updated);
      return updated;
    },
  },

  issues: {
    // GET /api/issues
    async getAll() {
      await delay(450);
      return readStore('cityos_issues', SEED_ISSUES);
    },

    // POST /api/issues
    async create({ title, location, reportedBy = 'citizen' }) {
      await delay(300);
      const current = readStore('cityos_issues', SEED_ISSUES);
      const newIssue = {
        id: `#${Math.floor(1000 + Math.random() * 9000)}`,
        title,
        location,
        status: 'Open',
        time: 'Just now',
        reportedBy,
      };
      const updated = [newIssue, ...current];
      writeStore('cityos_issues', updated);
      return updated;
    },

    // PATCH /api/issues/:id
    async updateStatus(issueId, newStatus) {
      await delay(250);
      const current = readStore('cityos_issues', SEED_ISSUES);
      const updated = current.map((issue) =>
        issue.id === issueId ? { ...issue, status: newStatus } : issue
      );
      writeStore('cityos_issues', updated);
      return updated;
    },
  },

  electricity: {
    // GET /api/electricity/zones
    async getZones() {
      await delay(450);
      return readStore('cityos_electricity', SEED_ELECTRICITY_ZONES);
    },

    // POST /api/electricity/refresh
    async refreshZones() {
      await delay(450);
      const current = readStore('cityos_electricity', SEED_ELECTRICITY_ZONES);
      const updated = current.map((z) => ({
        ...z,
        load:
          z.status === 'Outage'
            ? 0
            : Math.min(99, Math.max(40, z.load + Math.floor(Math.random() * 10 - 5))),
        lastUpdated: 'Just now',
      }));
      writeStore('cityos_electricity', updated);
      return updated;
    },
  },

  accidents: {
    // GET /api/accidents/reports
    async getReports() {
      await delay(450);
      return SEED_ACCIDENTS.map((a) => ({ ...a }));
    },
  },

  buses: {
    // GET /api/buses/routes
    async getRoutes() {
      await delay(450);
      return readStore('cityos_buses', SEED_BUSES);
    },

    // POST /api/buses/refresh
    async refreshRoutes() {
      await delay(450);
      const current = readStore('cityos_buses', SEED_BUSES);
      const updated = current.map((b) => ({
        ...b,
        passengers:
          b.status === 'Cancelled'
            ? 0
            : Math.min(80, Math.max(10, b.passengers + Math.floor(Math.random() * 10 - 5))),
      }));
      writeStore('cityos_buses', updated);
      return updated;
    },
  },
};
