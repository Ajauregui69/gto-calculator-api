/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = () => import('#controllers/auth_controller')
const HandsController = () => import('#controllers/hands_controller')
const GtoAnalysisController = () => import('#controllers/gto_analysis_controller')
const WaitlistController = () => import('#controllers/waitlist_controller')

// Health check
router.get('/', async () => {
  return {
    app: 'GTO Calculator API',
    version: '1.0.0',
    status: 'running',
  }
})

// Auth routes
router
  .group(() => {
    router.post('/register', [AuthController, 'register'])
    router.post('/login', [AuthController, 'login'])
    router.post('/logout', [AuthController, 'logout']).use(middleware.auth())
    router.get('/me', [AuthController, 'me']).use(middleware.auth())
  })
  .prefix('/api/auth')

// Hands routes
router
  .group(() => {
    router.get('/stats', [HandsController, 'stats'])
    router.get('/', [HandsController, 'index'])
    router.get('/:id', [HandsController, 'show'])
    router.post('/', [HandsController, 'store'])
    router.put('/:id', [HandsController, 'update'])
    router.patch('/:id', [HandsController, 'update'])
    router.delete('/:id', [HandsController, 'destroy'])
  })
  .prefix('/api/hands')
  .use(middleware.auth())

// GTO Analysis routes
router
  .group(() => {
    router.post('/analyze', [GtoAnalysisController, 'analyze'])
    router.post('/post-hand', [GtoAnalysisController, 'postHandAnalysis'])
  })
  .prefix('/api/gto')
  .use(middleware.auth())

// Waitlist routes (public)
router
  .group(() => {
    router.post('/', [WaitlistController, 'store'])
    router.get('/stats', [WaitlistController, 'stats']) // TODO: Agregar auth admin
    router.get('/', [WaitlistController, 'index']) // TODO: Agregar auth admin
  })
  .prefix('/api/waitlist')
