import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'

const addSupplier = async(req: ExtendedRequest, res: any) => {
    let params = req.body

    try {
        const created = await prisma.supplier.create({
            data: {
                name: params.name,
                contact_info: params.contact_info,
                address: params.address
            },
        });

        res.status(200).json(created)
    } catch (err) {
        console.log("Err: ", err)
    }
}

const getAllSupplier = async(req: any, res: any) => {
    
    const result = await prisma.supplier.findMany({
        orderBy: {
            id: 'asc'
        }
    })
    res.status(200).json(result)
}


export {
    addSupplier,
    getAllSupplier
}