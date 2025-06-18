import { stringify } from './../../../frontend/node_modules/postcss/lib/postcss.d';
import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'

interface CartItem {
    product_id: number,
    product_name: string,
    quantity: number
}
const addSales = async(req: ExtendedRequest, res: any) => {
    let cart_items = req.body.CartItems
    let total_amount = req.body.total_amount
    let payment_mode = req.body.payment_mode

    // for (const key in params) {
    //     if (params.hasOwnProperty(key)) {
    //         const value = params[key];
    //         console.log(value.product_name)

    // create sales here
    try {
        // // Create the Receipts
        // const receipt = await prisma.receipts.create({
        //     data: {
        //         sales_info: { connect: {sales_id: created.sales_id}}
        //     }
        // })

        const products = await prisma.product.findMany({
            where: {
                product_id: { in: cart_items.map((item: CartItem) => item.product_id) }
            }
        })

        const saleItemsData = cart_items.map((item: CartItem) => {
            const product = products.find(p => p.product_id === item.product_id)
            if (!product) throw new Error (`Product ${item.product_id} not found`)

            return {
                product_id: product.product_id,
                quantity: item.quantity,
                unit_price: product.price
            }
        })

        // const total = saleItemsData.reduce((sum: number, item: {unit_price: number; quantity: number}) => sum + item.unit_price * item.quantity)

        const sale = await prisma.sale.create({
            data: {
                total: total_amount,
                saleItems: {
                    create: saleItemsData
                },
                payment_mode: payment_mode,
                user_info: {
                    connect: {
                        id: req.user.id
                    }
                }
            },
            include: {
                saleItems: true,
                user_info: true
            }
        })
        res.status(200).json(sale)
    }
    catch(err) {
        console.log("err: ", err)
    }

}

const getAllSales = async(req: any, res: any) => {
    
    const result = await prisma.sale.findMany({
        orderBy: {
            id: 'asc'
        },
        where: {
            user_id: req.user.id
        }
    })
    res.status(200).json(result)
}

const getLatestSalesId = async(req: any, res: any) => {
    
    const result = await prisma.sale.findFirst({
        select: {
            id: true
        },
        orderBy: {
            id: 'desc'
        }
    })
    res.status(200).json(result)
}


export {
    addSales,
    getAllSales,
    getLatestSalesId
}