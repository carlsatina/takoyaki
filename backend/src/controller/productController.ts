import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'
import { uploadLogo } from '../middlewares/uploadLogo'

const addProduct = async(req: ExtendedRequest, res: any) => {
    let params = req.body

    try {
        const created = await prisma.products.create({
            data: {
                product_name: params.Products.product_name,
                short_description: params.Products.short_description,
                category: params.Products.category,
                sell_price: 0,
                cost: 0,
                quantity: 0,
                user_info: {
                    connect: {
                        id: req.user.id
                    }
                }
            }
        })

        res.status(200).json(created)
        // res.status(200).json("{message: done}")
    } catch (err) {
        console.log("Err: ", err)
    }
}

const getAllProduct = async(req: any, res: any) => {
    
    const result = await prisma.products.findMany({
        orderBy: {
            product_id: 'asc'
        },
        where: {
            user_id: req.user.id
        }
    })
    res.status(200).json(result)
}


export {
    addProduct,
    getAllProduct
}