import { RequestHandler, Router }from 'express'
import { Prisma, PrismaClient } from '@prisma/client'
import {
    addPackaging,
    getAllPackaging
} from '../controller/packagingController'

const makeRouter = (
    dbClient: PrismaClient,
    authenticateUser: RequestHandler,
    uploadLogo: any
): Router => {
    const router = Router()

    // Add Product
    router.post('/', authenticateUser, addPackaging)

    // Get All Products
    router.get('/', authenticateUser, getAllPackaging)

    return router
}

export default makeRouter