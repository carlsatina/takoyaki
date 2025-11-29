import { ExtendedRequest } from '../../extendedRequest'
import prisma from '../../lib/prisma'

// Convert incoming values to numbers or undefined so Prisma receives the right types
const toNumberOrUndefined = (val: any) => {
  if (val === undefined || val === null || val === '') return undefined
  const num = Number(val)
  return Number.isNaN(num) ? undefined : num
}

const addDailySales = async (req: ExtendedRequest, res: any) => {
  const payload = req.body
  let staffCashEntries = Array.isArray(payload.staff_cash_entries)
    ? payload.staff_cash_entries
    : []

  try {
    // Autopopulate staff cash entries from existing staff users if none were provided
    if (staffCashEntries.length === 0) {
      const staffUsers = await prisma.userInfo.findMany({
        where: { role: 'Staff' },
        select: { id: true }
      })
      staffCashEntries = staffUsers.map((u) => ({
        staff_id: u.id,
        cash_on_hand: 0,
        gcash: 0
      }))
    }

    const dailySales = await prisma.dailySales.create({
      data: {
        ...(payload.record_date && { record_date: new Date(payload.record_date) }),
        expense: toNumberOrUndefined(payload.expense),
        total_cash_on_hand: toNumberOrUndefined(payload.total_cash_on_hand),
        total_gcash: toNumberOrUndefined(payload.total_gcash),
        total_sales: toNumberOrUndefined(payload.total_sales),
        senior_discount: toNumberOrUndefined(payload.senior_discount),
        pos_cash_on_hand: toNumberOrUndefined(payload.pos_cash_on_hand),
        actual_cash_on_hand: toNumberOrUndefined(payload.actual_cash_on_hand),
        cash_goal: toNumberOrUndefined(payload.cash_goal),
        cash_needed_for_goal: toNumberOrUndefined(payload.cash_needed_for_goal),
        ...(staffCashEntries.length > 0 && {
          staffCashEntries: {
            create: staffCashEntries.map((entry: any) => ({
              staff_id: entry.staff_id,
              cash_on_hand: toNumberOrUndefined(entry.cash_on_hand) ?? 0,
              gcash: toNumberOrUndefined(entry.gcash) ?? 0
            }))
          }
        })
      },
      include: {
        staffCashEntries: true
      }
    })

    // Ensure staff have the Staff role set
    if (staffCashEntries.length > 0) {
      const staffIds = staffCashEntries
        .map((entry: any) => entry.staff_id)
        .filter((id: any) => typeof id === 'number')

      if (staffIds.length) {
        await prisma.userInfo.updateMany({
          where: { id: { in: staffIds } },
          data: { role: 'Staff' }
        })
      }
    }

    res.status(200).json(dailySales)
  } catch (err) {
    console.log('err: ', err)
    res.status(500).json({ error: 'Failed to create daily sales record' })
  }
}

const getDailySales = async (req: any, res: any) => {
  try {
    const result = await prisma.dailySales.findMany({
      orderBy: { record_date: 'desc' },
      include: { staffCashEntries: true }
    })

    res.status(200).json(result)
  } catch (err) {
    console.log('err: ', err)
    res.status(500).json({ error: 'Failed to fetch daily sales' })
  }
}

const getDailySalesById = async (req: any, res: any) => {
  const id = parseInt(req.params.id)

  try {
    const result = await prisma.dailySales.findUnique({
      where: { id },
      include: { staffCashEntries: true }
    })

    if (!result) {
      return res.status(404).json({ error: 'Daily sales record not found' })
    }

    res.status(200).json(result)
  } catch (err) {
    console.log('err: ', err)
    res.status(500).json({ error: 'Failed to fetch daily sales record' })
  }
}

const updateDailySales = async (req: any, res: any) => {
  const id = parseInt(req.params.id)
  const payload = req.body
  const hasStaffCashEntries = Array.isArray(payload.staff_cash_entries)
  const staffCashEntries = hasStaffCashEntries ? payload.staff_cash_entries : []

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.dailySales.update({
        where: { id },
        data: {
          ...(payload.record_date && { record_date: new Date(payload.record_date) }),
          expense: toNumberOrUndefined(payload.expense),
          total_cash_on_hand: toNumberOrUndefined(payload.total_cash_on_hand),
          total_gcash: toNumberOrUndefined(payload.total_gcash),
          total_sales: toNumberOrUndefined(payload.total_sales),
          senior_discount: toNumberOrUndefined(payload.senior_discount),
          pos_cash_on_hand: toNumberOrUndefined(payload.pos_cash_on_hand),
          actual_cash_on_hand: toNumberOrUndefined(payload.actual_cash_on_hand),
          cash_goal: toNumberOrUndefined(payload.cash_goal),
          cash_needed_for_goal: toNumberOrUndefined(payload.cash_needed_for_goal)
        }
      })

      if (hasStaffCashEntries) {
        await tx.dailySalesStaffCash.deleteMany({ where: { daily_sales_id: id } })
        if (staffCashEntries.length) {
          await tx.dailySalesStaffCash.createMany({
            data: staffCashEntries.map((entry: any) => ({
              daily_sales_id: id,
              staff_id: entry.staff_id,
              cash_on_hand: toNumberOrUndefined(entry.cash_on_hand) ?? 0,
              gcash: toNumberOrUndefined(entry.gcash) ?? 0
            }))
          })

          const staffIds = staffCashEntries
            .map((entry: any) => entry.staff_id)
            .filter((staffId: any) => typeof staffId === 'number')

          if (staffIds.length) {
            await tx.userInfo.updateMany({
              where: { id: { in: staffIds } },
              data: { role: 'Staff' }
            })
          }
        }
      }

      return tx.dailySales.findUnique({
        where: { id },
        include: { staffCashEntries: true }
      })
    })

    res.status(200).json(result)
  } catch (err) {
    console.log('err: ', err)
    res.status(500).json({ error: 'Failed to update daily sales record' })
  }
}

const deleteDailySales = async (req: any, res: any) => {
  const id = parseInt(req.params.id)

  try {
    await prisma.dailySales.delete({ where: { id } })
    res.status(200).json({ message: 'Daily sales record deleted' })
  } catch (err) {
    console.log('err: ', err)
    res.status(500).json({ error: 'Failed to delete daily sales record' })
  }
}

export {
  addDailySales,
  getDailySales,
  getDailySalesById,
  updateDailySales,
  deleteDailySales
}
