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

  try {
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

    // incorrect password redirect root
    if (!check) {
      return res.redirect('/');
    }
    // assign club to user
    if (check && req.user.access === 'u' && req.user.club_id === null) {
      const updateStat = await joinClub(club_id, req.user.id);
      if (updateStat) res.redirect('/club');
    }
  } catch (err) {
    next(err);
  }
};

// display club's homepage

const homePage = async (req, res, next) => {
  const club_id = req.params.club_id;
  // check user auth status

  const authStat =
    req.isAuthenticated() && req.user.club_id === parseInt(club_id);
  try {
    // fetch club messages from db

    const posts = await query.fetchClubPosts(club_id, authStat);
    res.render('club/clubHome', {
      title: 'Home',
      links: links,
      id: club_id,
      auth: authStat,
      data: posts,
    });
  } catch (err) {
    next(err);
  }
};

const newMessage = async (req, res, next) => {
  const authStat = req.isAuthenticated();
  if (!authStat) return res.redirect('/');
  const club_id = req.params.club_id;
  if (req.user.club_id !== parseInt(club_id)) return res.redirect('/club');
  try {
    const author_id = req.user.id;
    const title = req.body.postTitle;
    const post = req.body.message;

    const postMessage = await query.newPost(title, post, author_id, club_id);
    if (!postMessage)
      return res.render('partials/notFound', { title: 'Error' });
    return res.redirect(`/club/${club_id}/view`);
  } catch (err) {
    next(err);
  }
};

export { view, join, homePage, newMessage };
