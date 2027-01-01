import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const invoiceSchema = z.object({
  projectId: z.string(),
  clientId: z.string(),
  quotationId: z.string().optional(),
  items: z.array(z.object({
    name: z.string(),
    description: z.string().optional(),
    qty: z.coerce.number(),
    unit: z.string(),
    unitPrice: z.coerce.number(),
  })),
  discount: z.coerce.number().default(0),
  tax: z.coerce.number().default(0),
  notes: z.string().optional(),
  initialPayment: z.coerce.number().default(0),
  dueDate: z.string().datetime(),
});

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    await prisma.invoice.updateMany({
      where: {
        status: { in: ["SENT", "PARTIAL"] },
        dueDate: { lt: startOfToday },
      },
      data: { status: "OVERDUE" },
    });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const projectId = searchParams.get("projectId");

    const where: any = {};
    if (status) where.status = status;
    if (projectId) where.projectId = projectId;

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        project: true,
        client: true,
        quotation: { select: { id: true, number: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(invoices);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    const json = await request.json();
    const body = invoiceSchema.parse(json);

    // Auto-generate number: INV-YYYY-NNN
    const year = new Date().getFullYear();
    const lastInvoice = await prisma.invoice.findFirst({
      where: {
        number: {
          startsWith: `INV-${year}-`,
        }
      },
      orderBy: { number: "desc" },
      select: { number: true },
    });
    const lastSeq = lastInvoice
      ? parseInt(lastInvoice.number.split("-").pop() || "0", 10)
      : 0;
    const nextSeq = Number.isFinite(lastSeq) ? lastSeq + 1 : 1;
    const number = `INV-${year}-${String(nextSeq).padStart(3, '0')}`;

    const subtotal = body.items.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
    const totalAfterDiscount = Math.max(0, subtotal - body.discount);
    const taxAmount = (totalAfterDiscount * body.tax) / 100;
    const total = totalAfterDiscount + taxAmount;
    const initialPayment = Math.min(Math.max(body.initialPayment || 0, 0), total);
    const initialStatus = initialPayment >= total && total > 0 ? "PAID" : initialPayment > 0 ? "PARTIAL" : "DRAFT";

    const invoice = await prisma.$transaction(async (tx) => {
      const created = await tx.invoice.create({
        data: {
          number,
          projectId: body.projectId,
          clientId: body.clientId,
          quotationId: body.quotationId || null,
          subtotal,
          discount: body.discount,
          tax: body.tax,
          total,
          paidAmount: initialPayment,
          notes: body.notes || (initialPayment > 0 ? `Uang muka awal: Rp${initialPayment.toLocaleString("id-ID")}` : ""),
          dueDate: new Date(body.dueDate),
          status: initialStatus,
          items: {
            create: body.items.map(item => ({
              name: item.name,
              description: item.description,
              qty: item.qty,
              unit: item.unit,
              unitPrice: item.unitPrice,
              total: item.qty * item.unitPrice,
            }))
          }
        },
        include: { items: true, project: true, client: true, quotation: { select: { id: true, number: true } } }
      });

      if (initialPayment > 0) {
        await tx.payment.create({
          data: {
            invoiceId: created.id,
            amount: initialPayment,
            date: new Date(),
            method: "TRANSFER",
            note: "Uang muka awal (DP)",
          }
        });
      }

      return created;
    });

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("POST Invoice Error", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
