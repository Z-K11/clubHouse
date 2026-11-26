import db from './pool.js';
import path from 'node:path';
const origin = `Error file origins at ${path.join(import.meta.dirname)}`;

// method to retrieve data for all clubs
const getAllClubs = async () => {
  try {
    //query for club data
    const { rows } = await db.query(`SELECT id,name FROM clubs;`);

    //if not data found !ok
    if (!rows.length >= 1) {
      return { ok: false, message: 'No Clubs found' };
    }

    //if data found ok
    return { ok: true, clubs: rows };
  } catch (err) {
    console.log(origin);
    throw err;
  }
};

const fetchSecret = async (id) => {
  try {
    const { rows } = await db.query(
      `SELECT password FROM clubs WHERE id = $1`,
      [id]
    );
    if (!rows.length >= 1)
      return { ok: false, message: 'No Club found for id' };
    return { ok: true, club_data: rows[0] };
  } catch (err) {
    console.log(origin);
    throw err;
  }
};

export { getAllClubs, fetchSecret };
