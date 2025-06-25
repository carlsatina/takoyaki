import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'
import { uploadLogo } from '../middlewares/uploadLogo'

const addProduct = async(req: ExtendedRequest, res: any) => {
    let params = req.body

    try {
        const created = await prisma.product.create({
            data: {
                product_name: params.Products.product_name,
                category: params.Products.category,
                price: parseFloat(params.Products.sell_price),
                cost: parseFloat(params.Products.cost),
                quantity: 0
            }
        })

        res.status(200).json(created)
        // res.status(200).json("{message: done}")
    } catch (err) {
        console.log("Err: ", err)
    }
}

const getAllProduct = async(req: any, res: any) => {
    
    const result = await prisma.product.findMany({
        orderBy: {
            product_id: 'asc'
        }
    })
    res.status(200).json(result)
}


export {
    addProduct,
    getAllProduct
}