import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth'

export default class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  async register({ request, response }: HttpContext) {
    try {
      const payload = await request.validateUsing(registerValidator)

      // Check if user already exists
      const existingUser = await User.findBy('email', payload.email)
      if (existingUser) {
        return response.badRequest({ message: 'Email already registered' })
      }

      const user = await User.create(payload)

      // Generate access token
      const token = await User.accessTokens.create(user)

      return response.created({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
        },
        token: token.value!.release(),
      })
    } catch (error) {
      if (error.messages) {
        return response.badRequest({ errors: error.messages })
      }
      return response.badRequest({ message: 'Registration failed' })
    }
  }

  /**
   * Login a user
   * POST /api/auth/login
   */
  async login({ request, response }: HttpContext) {
    try {
      const { email, password } = await request.validateUsing(loginValidator)

      // Verify credentials
      const user = await User.verifyCredentials(email, password)

      // Generate access token
      const token = await User.accessTokens.create(user)

      return response.ok({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
        },
        token: token.value!.release(),
      })
    } catch (error) {
      return response.unauthorized({ message: 'Invalid credentials' })
    }
  }

  /**
   * Logout a user
   * POST /api/auth/logout
   */
  async logout({ auth, response }: HttpContext) {
    try {
      const user = auth.getUserOrFail()
      await User.accessTokens.delete(user, user.currentAccessToken.identifier)
      return response.ok({ message: 'Logged out successfully' })
    } catch (error) {
      return response.unauthorized({ message: 'Not authenticated' })
    }
  }

  /**
   * Get current authenticated user
   * GET /api/auth/me
   */
  async me({ auth, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      return response.ok({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        createdAt: user.createdAt,
      })
    } catch (error) {
      return response.unauthorized({ message: 'Not authenticated' })
    }
  }
}