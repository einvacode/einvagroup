import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    await prisma.invoice.updateMany({
      where: {
        status: { in: ["SENT", "PARTIAL"] },
        dueDate: { lt: startOfToday },
      },
      data: { status: "OVERDUE" },
    })

    const invoices = await prisma.invoice.findMany({
      include: {
        project: true,
        payments: true,
      }
    })

    let totalRevenue = 0
    let totalOutstanding = 0

    const currentYear = new Date().getFullYear()
    const monthlyDataMap = new Map<string, { month: string; income: number; expense: number }>()
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

    months.forEach((month) => {
      monthlyDataMap.set(month, { month, income: 0, expense: 0 })
    })

    const revenueByTypeMap = new Map<string, number>()

    invoices.forEach((inv) => {
      const total = Number(inv.total || 0)
      const paymentsSum = inv.payments.reduce((sum, pay) => sum + pay.amount, 0)
      const paid = Math.max(Number(inv.paidAmount || 0), paymentsSum)

      totalRevenue += paid
      totalOutstanding += Math.max(0, total - paid)

      inv.payments.forEach((payment) => {
        const payDate = new Date(payment.date)
        if (payDate.getFullYear() === currentYear) {
          const monthName = months[payDate.getMonth()]
          const mData = monthlyDataMap.get(monthName)
          if (mData) mData.income += payment.amount
        }
      })

      const legacyDiff = paid - paymentsSum
      if (legacyDiff > 0) {
        const createdDate = new Date(inv.createdAt)
        if (createdDate.getFullYear() === currentYear) {
          const monthName = months[createdDate.getMonth()]
          const mData = monthlyDataMap.get(monthName)
          if (mData) mData.income += legacyDiff
        }
      }

      const type = (inv.project?.type || "LAINNYA").toUpperCase()
      const current = revenueByTypeMap.get(type) || 0
      revenueByTypeMap.set(type, current + paid)
    })

    const expenses = await prisma.expense.findMany()

    let totalExpenses = 0
    expenses.forEach((exp) => {
      totalExpenses += exp.amount

      const expDate = new Date(exp.date)
      if (expDate.getFullYear() === currentYear) {
        const monthName = months[expDate.getMonth()]
        const mData = monthlyDataMap.get(monthName)
        if (mData) mData.expense += exp.amount
      }
    })

    const netProfit = totalRevenue - totalExpenses

    const revenueByType = Array.from(revenueByTypeMap.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)

    const statusCounts: Record<string, number> = {}
    invoices.forEach((inv) => {
      const key = (inv.status || "").toUpperCase()
      statusCounts[key] = (statusCounts[key] || 0) + 1
    })

    const invoiceStatus = [
      { name: 'Lunas', value: statusCounts['PAID'] || 0, color: '#16a34a' },
      { name: 'Dibayar Sebagian', value: statusCounts['PARTIAL'] || 0, color: '#d97706' },
      { name: 'Terkirim', value: statusCounts['SENT'] || 0, color: '#2563eb' },
      { name: 'Draft', value: statusCounts['DRAFT'] || 0, color: '#9ca3af' },
      { name: 'Jatuh Tempo', value: statusCounts['OVERDUE'] || 0, color: '#dc2626' }
    ].filter((s) => s.value > 0)

    const projects = await prisma.project.findMany({
      include: {
        invoices: {
          include: { payments: true }
        },
        expenses: true,
      }
    })

    const projectFinances = projects.map((p) => {
      let contractValue = 0
      let paid = 0
      const expense = p.expenses.reduce((sum, e) => sum + e.amount, 0)

      p.invoices.forEach((inv) => {
        const invTotal = Number(inv.total || 0)
        const paymentsSum = inv.payments.reduce((sum, pay) => sum + pay.amount, 0)
        const invPaid = Math.max(Number(inv.paidAmount || 0), paymentsSum)
        contractValue += invTotal
        paid += invPaid
      })

      return {
        id: p.id,
        name: p.name,
        type: p.type,
        status: p.status,
        contractValue,
        paid,
        remaining: Math.max(0, contractValue - paid),
        expense,
        profit: paid - expense
      }
    })

    return NextResponse.json({
      totalRevenue,
      totalOutstanding,
      totalExpenses,
      netProfit,
      monthlyData: Array.from(monthlyDataMap.values()),
      revenueByType,
      invoiceStatus,
      projectFinances
    })
  } catch (error) {
    console.error("GET /api/finance/summary error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
