import { UserInfo, Products } from './../../node_modules/.prisma/client/index.d';
import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'
import { uploadLogo } from '../middlewares/uploadLogo'

const addProduct = async(req: ExtendedRequest, res: any) => {
    let params = req.body

    try {
    //     const created = await prisma.products.create({
    //         data: {
    //             product_name: params.Products.product_name,
    //             contact_number: {
    //                 createMany: {
    //                     data: params.contactNo
    //                 }
    //             },
    //             home_service: 0,
    //             tags: {
    //                 createMany: {
    //                     data: params.tags
    //                 }
    //             },
    //             services: {
    //                 create: {
    //                     description: serviceOffered,
    //                     category: params.category.categorySelected,
    //                     sub_category: params.category.subCategorySelected
    //                 }
    //             },
    //             address: {
    //                 create: {
    //                     address: params.storeInfo.address,
    //                     city: params.storeInfo.city,
    //                     barangay: params.storeInfo.barangay,
    //                     zip_code: '6000'
    //                 }
    //             },
    //             owner: {
    //                 connect: {
    //                     id: req.user.id
    //                 }
    //             }
    //         }
    //     })

        //res.status(200).json(created)
        res.status(200).json("{message: done}")
    } catch (err) {
        console.log("Err: ", err)
    }
}


export {
    addProduct
}