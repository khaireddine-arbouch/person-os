import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const assessmentSession = await prisma.assessmentSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: "COMPLETED" },
    include: {
      result: true,
      assessmentVersion: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!assessmentSession?.result) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = assessmentSession.result;
  const archetype = result.archetype as any;
  const riskMap = result.riskMap as any;
  const careerAlignment = result.careerAlignment as any;
  const founderReadiness = result.founderReadiness as any;
  const blindSpots = result.blindSpotHeatmap as any;
  const skillStrategy = result.skillStrategy as any;
  const recommendations = result.recommendations as any;
  const validityReport = result.validityReport as any;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>PersonOS Assessment Report</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; color: #111827; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { font-size: 24px; font-weight: 700; margin-bottom: 8px; color: #DC2626; }
    h2 { font-size: 18px; font-weight: 600; margin: 24px 0 12px; padding-bottom: 8px; border-bottom: 2px solid #F3F4F6; }
    h3 { font-size: 14px; font-weight: 600; margin: 16px 0 8px; }
    p { font-size: 13px; margin-bottom: 8px; color: #374151; }
    .header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 3px solid #DC2626; }
    .header .subtitle { color: #6B7280; font-size: 13px; }
    .section { margin-bottom: 24px; page-break-inside: avoid; }
    .score-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #F3F4F6; font-size: 13px; }
    .score-label { color: #6B7280; }
    .score-value { font-weight: 600; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; }
    .badge-green { background: #ECFDF5; color: #059669; }
    .badge-red { background: #FEF2F2; color: #DC2626; }
    .badge-yellow { background: #FEF9C3; color: #A16207; }
    .warning { background: #FEF9C3; padding: 12px; border-radius: 8px; margin: 8px 0; font-size: 12px; border-left: 3px solid #F59E0B; }
    .path-item { padding: 8px 12px; border-radius: 6px; margin-bottom: 4px; font-size: 13px; display: flex; justify-content: space-between; }
    .path-rec { background: #ECFDF5; }
    .path-mis { background: #FEF2F2; }
    .path-pos { background: #F9FAFB; }
    .footer { text-align: center; margin-top: 40px; padding-top: 16px; border-top: 1px solid #E5E7EB; color: #9CA3AF; font-size: 11px; }
    @media print { body { padding: 20px; } .section { page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>PersonOS Assessment Report</h1>
    <p class="subtitle">${assessmentSession.assessmentVersion.title} v${assessmentSession.assessmentVersion.version}</p>
    <p class="subtitle">${assessmentSession.user.name || assessmentSession.user.email} — ${new Date(assessmentSession.completedAt || "").toLocaleDateString()}</p>
    <p class="subtitle">Integrity: <span class="badge ${validityReport?.overallIntegrity === "HIGH" ? "badge-green" : validityReport?.overallIntegrity === "MODERATE" ? "badge-yellow" : "badge-red"}">${validityReport?.overallIntegrity || "N/A"}</span></p>
  </div>

  <div class="section">
    <h2>Executive Summary</h2>
    <p>${(result.executiveSummary || "").replace(/\n/g, "<br/>")}</p>
  </div>

  <div class="section">
    <h2>Archetype Classification</h2>
    <p><strong>Primary:</strong> ${archetype?.primary || "N/A"} | <strong>Secondary:</strong> ${archetype?.secondary || "N/A"}</p>
    <p>${archetype?.description || ""}</p>
    ${archetype?.scores ? Object.entries(archetype.scores).map(([k, v]) => `<div class="score-row"><span class="score-label">${k}</span><span class="score-value">${Math.round(v as number)}</span></div>`).join("") : ""}
  </div>

  <div class="section">
    <h2>Risk Profile</h2>
    <div class="score-row"><span class="score-label">Risk Capacity</span><span class="score-value">${riskMap?.riskCapacity || 0}</span></div>
    <div class="score-row"><span class="score-label">Risk Appetite</span><span class="score-value">${riskMap?.riskAppetite || 0}</span></div>
    ${riskMap?.mismatchAlert ? `<div class="warning">${riskMap.mismatchDescription}</div>` : ""}
  </div>

  <div class="section">
    <h2>Career Alignment</h2>
    ${careerAlignment?.paths?.map((p: any) => `<div class="path-item ${p.recommendation === "RECOMMENDED" ? "path-rec" : p.recommendation === "MISALIGNED" ? "path-mis" : "path-pos"}"><span>${p.name}</span><span>${p.score} (${p.percentile}th pctl)</span></div>`).join("") || ""}
    ${careerAlignment?.rejectedTwo?.length > 0 ? "<h3>Misaligned Paths</h3>" + careerAlignment.rejectedTwo.map((r: any) => `<p><strong>${r.name}:</strong> ${r.reason}</p>`).join("") : ""}
  </div>

  <div class="section">
    <h2>Founder & Operator Index</h2>
    <div class="score-row"><span class="score-label">Overall Score</span><span class="score-value">${founderReadiness?.overallScore || 0}</span></div>
    <div class="score-row"><span class="score-label">Viability Probability</span><span class="score-value">${founderReadiness?.viabilityProbability || 0}%</span></div>
    ${founderReadiness?.indices ? Object.entries(founderReadiness.indices).map(([k, v]) => `<div class="score-row"><span class="score-label">${k.replace(/([A-Z])/g, " $1").trim()}</span><span class="score-value">${v}</span></div>`).join("") : ""}
    ${founderReadiness?.structuralWeaknesses?.length > 0 ? "<h3>Structural Weaknesses</h3>" + founderReadiness.structuralWeaknesses.map((w: string) => `<div class="warning">${w}</div>`).join("") : ""}
  </div>

  <div class="section">
    <h2>Blind Spot Heatmap</h2>
    ${blindSpots?.heatmap?.map((h: any) => `<div class="score-row"><span class="score-label">${h.dimension}</span><span class="score-value" style="color: ${h.severity > 60 ? "#DC2626" : h.severity > 40 ? "#F59E0B" : "#059669"}">${h.severity}</span></div>`).join("") || ""}
  </div>

  <div class="section">
    <h2>Skill Strategy</h2>
    <p><strong>${skillStrategy?.archetype || ""}</strong></p>
    <p>${skillStrategy?.description || ""}</p>
    <p><em>${skillStrategy?.compoundingTrajectory || ""}</em></p>
  </div>

  <div class="section">
    <h2>12-Month Action Plan</h2>
    ${recommendations?.next12Months?.map((r: string, i: number) => `<p>${i + 1}. ${r}</p>`).join("") || ""}
  </div>

  ${recommendations?.warnings?.length > 0 ? `<div class="section"><h2>Warnings</h2>${recommendations.warnings.map((w: string) => `<div class="warning">${w}</div>`).join("")}</div>` : ""}

  <div class="footer">
    <p>PersonOS — Decision-grade professional assessment system</p>
    <p>Generated ${new Date().toLocaleDateString()} — This report is confidential</p>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="person-os-report-${sessionId}.html"`,
    },
  });
}
