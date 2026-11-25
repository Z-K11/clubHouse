import links from '../data/links.js';
import * as query from '../db/clubQuery.js';
import path from 'node:path';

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
        clubs: [{ name: 'No clubs exist' }],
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

export { view };
