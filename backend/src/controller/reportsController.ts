import { stringify } from './../../../frontend/node_modules/postcss/lib/postcss.d';
import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'

const getNumberOfReceipts = async(req: any, res: any) => {
    const { startDate, endDate } = req.query

    const startDateObj = new Date(startDate)
    startDateObj.setHours(0, 0, 0, 0)

    const adjustedEndDate = new Date(endDate)
    adjustedEndDate.setHours(23, 59, 59, 999)

    const salesCount = await prisma.sale.count({
        where: {
          date: {
            gte: startDateObj,
            lt: adjustedEndDate
          }
        }
      });

    // const jsonData = JSON.parse(`{"revenue":${revenue},"receipts":${numOfReceipts}}`)
    res.status(200).json(salesCount)  
}

const getSalesReport = async(req: any, res: any) => {
    const { startDate, endDate } = req.query

    const startDateObj = new Date(startDate)
    startDateObj.setHours(0, 0, 0, 0)

    const adjustedEndDate = new Date(endDate)
    adjustedEndDate.setHours(23, 59, 59, 999)


    // Get products with their sale quantities
    const products = await prisma.product.findMany({
        where: {
          saleItems: {
            some: {
              sale: {
                date: {
                  gte: startDateObj,
                  lt: adjustedEndDate
                }
              }
            }
          }
        },
        include: {
          saleItems: {
            where: {
              sale: {
                date: {
                  gte: startDateObj,
                  lt: adjustedEndDate
                }
              }
            },
            select: {
              quantity: true,
              unit_price: true,
              sale_id: true
            }
          }
        }
      });
  
      // Format the response
      const finalResult = products.map(product => {

        const totalSold = product.saleItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalRevenue = product.saleItems.reduce(
          (sum, item) => sum + (item.quantity * item.unit_price), 0
        );
  
        return {
          productId: product.product_id,
          name: product.product_name,
          category: product.category,
          price: product.price,
          totalSold,
          totalRevenue,
          image: product.image
        };
      });

      console.log("finalresult: ", finalResult)
    // const jsonData = JSON.parse(`{"revenue":${revenue},"receipts":${numOfReceipts}}`)
    res.status(200).json(finalResult)  

}


export {
    getSalesReport,
    getNumberOfReceipts
}