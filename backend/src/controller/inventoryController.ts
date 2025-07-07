import prisma from '../../lib/prisma'

const getInventoryByType = async(req: any, res: any) => {
    
    let params = req.query.type

    const result = await prisma.inventory.findMany({
        where: {
            type: params
        },
        orderBy: {
            id: 'asc'
        }
    })
    res.status(200).json(result)
}


export {
    getInventoryByType
}