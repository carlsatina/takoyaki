import { RequestHandler, Router }from 'express'
import { Prisma, PrismaClient } from '@prisma/client'
import {
    addIngredient,
    getAllIngredient
} from '../controller/ingredientController'

const makeRouter = (
    dbClient: PrismaClient,
    authenticateUser: RequestHandler,
    uploadLogo: any
): Router => {
    const router = Router()

    // Add Product
    router.post('/', authenticateUser, addIngredient)

    // Get All Products
    router.get('/', authenticateUser, getAllIngredient)

    return router
}

export default makeRouter