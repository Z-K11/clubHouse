import links from '../data/links.js';
import * as query from '../db/clubQuery.js';
import { joinClub } from '../db/query.js';
import { verify } from '../config/encrypter.js';

const origin = `Error file origin path : ${import.meta.dirname}`;

// render all clubs related information on the page

const view = async (req, res, next) => {
  try {
    //query and wait for club data
    const clubData = await query.getAllClubs();

    if (!clubData.ok) {
      //render page with error message no clubs exist
      return res.status(400).render('club/viewClub', {
        title: 'Clubs',
        links: links,
        clubs: [{ name: 'No clubs exist', id: null }],
      });
    }

    //render page with club information
    res.render('club/viewClub', {
      title: 'Clubs',
      links: links,
      clubs: clubData.clubs,
    });
  } catch (err) {
    console.log(origin);
    next(err);
  }
};

// process post request to join a specific club

const join = async (req, res, next) => {
  //check if user is authenticated
  if (!req.isAuthenticated()) return res.redirect('/authRequired');

  //check if user already has a club id
  if (req.user.club_id) {
    return res.redirect('/club');
  }
  // extract club id from request
  const club_id = req.params.club_id;
  // fetch club password from the db

  const club_secret = await query.fetchSecret(club_id);
  if (!club_secret.ok) {
    // no club found
    return res.status(400).render('club/viewClub', {
      title: 'Clubs',
      links: links,
      clubs: [{ name: 'No clubs exist', id: null }],
    });
  }
  const check = await verify(req.body.code, club_secret.club_data.password);

  if (!check) {
    return res.redirect('/');
  }
  if (check && req.user.access === 'u' && req.user.club_id === null) {
    console.log('Joining Club');
    const updateStat = await joinClub(club_id, req.user.id);
    if (updateStat)
      console.log(`Club Joined Successfully ${req.user.username} club_id =
      ${req.user.club_id}`);
    res.redirect('/club');
  }
};

export { view, join };
