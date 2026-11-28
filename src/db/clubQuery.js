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

const fetchClubPosts = async (club_id, authStat) => {
  try {
    const { rows } = authStat
      ? await db.query(
          `SELECT p.id,p.title,p.message,p.created_at AS timeStamp,
      u.f_name,u.l_name FROM post_board AS p INNER JOIN users AS u ON u.id = p.author_id
      WHERE p.club_id = $1`,
          [club_id]
        )
      : await db.query(
          `SELECT id,title,message FROM post_board
    WHERE club_id = $1`,
          [club_id]
        );
    return rows;
  } catch (err) {
    console.log(origin);
    throw err;
  }
};

const newPost = async (title, postMessage, author_id, club_id) => {
  const response = await db.query(
    `INSERT INTO post_board(title,message,author_id,club_id)
    VALUES ($1,$2,$3,$4)`,
    [title, postMessage, author_id, club_id]
  );
  return response.rowCount >= 1;
};

export { getAllClubs, fetchSecret, fetchClubPosts, newPost };
