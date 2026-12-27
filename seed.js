import { hashPassword, transaction } from './db.js';

// Password for every demo account below. Demo data is for trying the system out only.
export const DEMO_PASSWORD = 'training-demo-1';

const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const stamp = (offset) => new Date(Date.now() + offset * 86400000).toISOString();

/** Fills an empty database: one real admin if ADMIN_EMAIL and ADMIN_PASSWORD are set, demo data otherwise. */
export function seedIfEmpty(db, env = process.env) {
  if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n > 0) return;

  const addUser = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, department, is_admin, manager_id) VALUES (?,?,?,?,?,?,?)');

  if (env.ADMIN_EMAIL || env.ADMIN_PASSWORD) {
    if (!env.ADMIN_EMAIL || (env.ADMIN_PASSWORD ?? '').length < 10) {
      throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters).');
    }
    addUser.run(1, env.ADMIN_NAME || 'Administrator', env.ADMIN_EMAIL.trim().toLowerCase(),
      hashPassword(env.ADMIN_PASSWORD), 'Training Office', 1, null);
    return;
  }

  transaction(db, () => {
    const hash = hashPassword(DEMO_PASSWORD);
    addUser.run(1, 'Dana Khalid', 'admin@example.com', hash, 'Training Office', 1, null);
    addUser.run(2, 'Omar Nasser', 'manager@example.com', hash, 'Engineering', 0, 1);
    addUser.run(3, 'Sara Ahmad', 'employee@example.com', hash, 'Engineering', 0, 2);
    addUser.run(4, 'Yousef Ali', 'yousef@example.com', hash, 'Engineering', 0, 2);
    addUser.run(5, 'Maya Haddad', 'admin2@example.com', hash, 'Training Office', 1, 1);

    const addRequest = db.prepare(`INSERT INTO requests
      (user_id, title, provider, format, start_date, end_date, cost, reason, status, rev, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
    const addEvent = db.prepare(
      'INSERT INTO events (request_id, user_id, action, note, created_at) VALUES (?,?,?,?,?)');

    const samples = [
      [[3, 'AWS Solutions Architect course', 'Cloud Academy', 'Online', day(21), day(25), 285000,
        'We move two services to AWS next quarter and I will own the setup.', 'pending_manager', 1, stamp(-1)],
        [[3, 'submitted', '', stamp(-1)]]],
      [[4, 'Advanced SQL workshop', 'DataWorks Institute', 'In person', day(14), day(15), 160000,
        'Monthly reports take hours to run. I want to learn to tune the queries myself.', 'pending_training', 2, stamp(-4)],
        [[4, 'submitted', '', stamp(-4)], [2, 'manager_approved', 'Good timing before year-end reporting.', stamp(-3)]]],
      [[2, 'Leading technical teams', 'Gulf Management Centre', 'In person', day(30), day(32), 420000,
        'The team grew from three to seven people this year.', 'approved', 3, stamp(-12)],
        [[2, 'submitted', '', stamp(-12)], [1, 'manager_approved', '', stamp(-11)], [5, 'training_approved', 'Seat reserved.', stamp(-9)]]],
      [[3, 'Accessibility fundamentals', 'Open Web School', 'Online', day(-20), day(-19), 45000,
        'Our public forms need to work with screen readers.', 'completed', 4, stamp(-40)],
        [[3, 'submitted', '', stamp(-40)], [2, 'manager_approved', '', stamp(-39)], [1, 'training_approved', '', stamp(-37)],
          [3, 'completed', 'Shared notes with the team.', stamp(-18)]]],
      [[4, 'International developer conference', 'DevSummit', 'In person', day(45), day(48), 1250000,
        'To see what other teams are building.', 'rejected', 2, stamp(-8)],
        [[4, 'submitted', '', stamp(-8)], [2, 'rejected', 'Travel budget is used up for this year. Please ask again next year.', stamp(-7)]]],
    ];
    for (const [request, events] of samples) {
      const id = addRequest.run(...request).lastInsertRowid;
      for (const event of events) addEvent.run(id, ...event);
    }
  });
}
