import { Router } from 'express';
import * as club from '../controllers/club.js';

const clubRouter = Router();

clubRouter.get('/', club.view);

export default clubRouter;
