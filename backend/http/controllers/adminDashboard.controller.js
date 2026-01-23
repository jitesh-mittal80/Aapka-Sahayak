import prisma from "../../prisma/client.js";

export async function getTodayActivity(req, res) {
  try {
    // 1. today start & end
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    // 2. fetch data
    const newComplaints = await prisma.complaint.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { citizen: true },
      orderBy: { createdAt: "desc" }
    });

    const resolvedComplaints = await prisma.complaint.findMany({
      where: {
        status: "RESOLVED_CONFIRMED",
        verifiedAt: { gte: start, lte: end }
      },
      include: { citizen: true }
    });

    const callLogs = await prisma.callLog.findMany({
      where: { createdAt: { gte: start, lte: end } },
      orderBy: { createdAt: "desc" }
    });

    // 3. send response
    res.json({
      summary: {
        newComplaints: newComplaints.length,
        resolvedToday: resolvedComplaints.length,
        callsMade: callLogs.length
      },
      newComplaints,
      resolvedComplaints,
      callLogs
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load today activity" });
  }
}
