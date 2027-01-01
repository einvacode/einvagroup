import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        items: true,
        project: true,
        client: true,
      },
    });

    if (!quotation) {
      return new NextResponse("Not Found", { status: 404 });
    }

    return NextResponse.json(quotation);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    const body = await request.json();

    const quotation = await prisma.$transaction(async (tx) => {
      const updateData: { status?: string; notes?: string } = {};
      if (body.status !== undefined) updateData.status = body.status;
      if (body.notes !== undefined) updateData.notes = body.notes;

      const updated = await tx.quotation.update({
        where: { id },
        data: updateData,
      });

      if (body.status === "ACCEPTED") {
        const project = await tx.project.findUnique({
          where: { id: updated.projectId },
        });
        if (project) {
          const projectUpdate: { status?: string; budget?: number } = {};
          if ((project.status || "").toUpperCase() === "PLANNING") {
            projectUpdate.status = "IN_PROGRESS";
          }
          if ((project.budget || 0) === 0 && updated.total > 0) {
            projectUpdate.budget = updated.total;
          }
          if (Object.keys(projectUpdate).length > 0) {
            await tx.project.update({
              where: { id: project.id },
              data: projectUpdate,
            });
          }
        }
      }

      return updated;
    });

    return NextResponse.json(quotation);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    await prisma.$transaction(async (tx) => {
      await tx.invoice.updateMany({
        where: { quotationId: id },
        data: { quotationId: null },
      });
      await tx.quotationItem.deleteMany({ where: { quotationId: id } });
      await tx.quotation.delete({ where: { id } });
    });

    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    console.error("DELETE quotation error", error);
    return new NextResponse(error.message || "Internal Error", { status: 500 });
  }
}
