import { Router } from 'express';
import * as club from '../controllers/club.js';

const clubRouter = Router();

clubRouter.get('/', club.view);

clubRouter.post('/:club_id/join', club.join);

export default clubRouter;
