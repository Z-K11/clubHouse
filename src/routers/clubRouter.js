import { Router } from 'express';
import * as club from '../controllers/club.js';

const clubRouter = Router();

clubRouter.get('/', club.view);

clubRouter.post('/:club_id/join', club.join);

clubRouter.get('/:club_id/view', club.homePage);

export default clubRouter;
