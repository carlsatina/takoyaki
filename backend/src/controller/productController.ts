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

        console.log("Created from backend: ", created)
        res.status(200).json(created)
        // res.status(200).json("{message: done}")
    } catch (err) {
        console.log("Err: ", err)
    }
}


export {
    addProduct
}