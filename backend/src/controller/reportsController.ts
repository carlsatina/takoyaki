import prisma from '../../lib/prisma'
import { startOfHour, format } from 'date-fns'
import { toZonedTime, format as tzFormat } from 'date-fns-tz'
import { userInfo } from 'os'

const getSalesByPaymentMode = async(req: any, res: any) => {
    const { startDate, endDate } = req.query

    const startDateObj = new Date(startDate)
    startDateObj.setHours(0, 0, 0, 0)

    const adjustedEndDate = new Date(endDate)
    adjustedEndDate.setHours(23, 59, 59, 999)

    const revenueByPaymentMode = await prisma.sale.groupBy({
        by: ['payment_mode'],
        where: {
            date: {
                gte: startDateObj,
                lt: adjustedEndDate
            }
        },
        _sum: {
          total: true
        },
        _count: {
          _all: true
        }
      });
  
      const result = revenueByPaymentMode.map(item => ({
        paymentMode: item.payment_mode,
        totalRevenue: item._sum.total,
        transactionCount: item._count._all
      }));

    // const jsonData = JSON.parse(`{"revenue":${revenue},"receipts":${numOfReceipts}}`)
    res.status(200).json(result)  
}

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
        orderBy: [
            { category: 'desc' },
            { product_name: 'asc' }
        ],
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
            include: {
                sale: {
                    include: {
                        user_info: true
                    }
                }
            }
          }
        }
      });
  
        // 🧾 Count total number of receipts (sales)
        const totalReceipts = await prisma.sale.count({
            where: {
                date: {
                gte: startDateObj,
                lt: adjustedEndDate,
                },
            },
        });
      // Format the response
      const finalResult = products.map(product => {
        const totalSold = product.saleItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalRevenue = product.saleItems.reduce(
          (sum, item) => sum + (item.quantity * item.unit_price), 0
        );
        const totalProfit = product.saleItems.reduce(
          (sum, item) => sum + (item.quantity * product.cost), 0
        );
        return {
          productId: product.product_id,
          name: product.product_name,
          category: product.category,
          price: product.price,
          totalSold,
          totalRevenue,
          totalProfit,
          image: product.image
        };
      });

    // Sales per user
    const userSales = await prisma.sale.groupBy({
        by: ['user_id'],
        where: {
            date: {
                gte: startDateObj,
                lt: adjustedEndDate,
            }
        },
        _sum: {
        total: true,
        },
    })

    const userSalesReport = await Promise.all(
        userSales.map(async (r) => {
            const user = await prisma.userInfo.findUnique({
                where: { id: r.user_id },
                select: { full_name: true },
            });
            return {
                user_id: r.user_id,
                full_name: user?.full_name || null,
                total_sales: r._sum.total,
            };
        })
    );

    // const jsonData = JSON.parse(`{"revenue":${revenue},"receipts":${numOfReceipts}}`)
    res.status(200).json({
        totalReceipts,
        products: finalResult,
        userSales: userSalesReport
    })

}

const getSalesByHour = async(req: any, res: any) => {
    const { startDate, endDate } = req.query

    const startDateObj = new Date(startDate)
    startDateObj.setHours(0, 0, 0, 0)

    const adjustedEndDate = new Date(endDate)
    adjustedEndDate.setHours(23, 59, 59, 999)

    const sales = await prisma.sale.findMany({
      where: {
        date: {
            gte: startDateObj,
            lt: adjustedEndDate
        }
      },
      select: {
        date: true,
        total: true
      }
    });

    // Aggregate sales per hour
    const hourlyMap: any = {};

    for (const sale of sales) {
      const timeZone = 'Asia/Manila'
      const hourLabel = format(toZonedTime(sale.date, timeZone), 'ha').toLocaleLowerCase();

      if (!hourlyMap[hourLabel]) {
        hourlyMap[hourLabel] = 0;
      }

      hourlyMap[hourLabel] += sale.total;
    }

    // Convert map to array
    const result = Object.entries(hourlyMap).map(([saleDate, totalRevenue]) => ({
      saleDate,
      totalRevenue,
    }));

    res.status(200).json(result)  

}

export {
    getSalesReport,
    getNumberOfReceipts,
    getSalesByPaymentMode,
    getSalesByHour
}