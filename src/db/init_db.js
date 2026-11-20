import { Client } from 'pg';
import path from 'node:path';
import { loadEnvFile } from 'node:process';
import { encryptPassword } from '../config/encrypter.js';

//importing env

loadEnvFile(path.join(import.meta.dirname, '../data.env'));

const def_club_name = 'Q_Club';

const databaseInitializer = async () => {
  let inTransaction = false;
  console.log('Setting up tables for the app');
  const db = new Client({ connectionString: process.env.DB_URL });
  //open a new connection to the database
  try {
    await db.connect();

    //initiate transaction
    await db.query('BEGIN');
    inTransaction = true;
    await db.query(`CREATE TABLE IF NOT EXISTS clubs(id INT PRIMARY KEY GENERATED ALWAYS
      AS IDENTITY,name TEXT NOT NULL UNIQUE,password VARCHAR(255) UNIQUE)`);
    const q_club_pass = await encryptPassword(process.env.Q_CLUB);
    const { rows } = await db.query(
      `INSERT INTO clubs(name,password) 
      VALUES ($1,$2);`,
      [def_club_name, q_club_pass]
    );
    await db.query(`CREATE TABLE IF NOT EXISTS users(id INT PRIMARY KEY GENERATED ALWAYS
    AS IDENTITY ,username VARCHAR(255) NOT NULL ,password VARCHAR(255) NOT NULL
    ,f_name VARCHAR(255) NOT NULL, l_name VARCHAR(255) NOT NULL,
     access VARCHAR(1) NOT NULL DEFAULT 'u',club_id INT REFERENCES clubs(id));`);
    await db.query(`CREATE TABLE IF NOT EXISTS post_board(id INT PRIMARY KEY GENERATED
         ALWAYS AS IDENTITY ,title VARCHAR(100) NOT NULL,message TEXT NOT NULL,
         author_id INT NOT NULL REFERENCES users(id),created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
         club_id INT REFERENCES clubs(id))`);
    await db.query(`COMMIT`);
  } catch (err) {
    console.error(err);
    if (inTransaction) await db.query(`ROLLBACK`);
  } finally {
    await db.end();
  }
};
databaseInitializer();
