import { RequestHandler, Router }from 'express'
import { Prisma, PrismaClient } from '@prisma/client'
import {
    getSalesReport,
    getNumberOfReceipts
} from '../controller/reportsController'

const makeRouter = (
    dbClient: PrismaClient,
    authenticateUser: RequestHandler
): Router => {
    const router = Router()

    // Get Sales Reports
    router.get('/', authenticateUser, getSalesReport)

    // Get number of sales receipts
    router.get('/receipts', authenticateUser, getNumberOfReceipts)

    return router
}

export default makeRouter