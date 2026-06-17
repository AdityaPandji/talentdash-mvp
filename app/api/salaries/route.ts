import { NextRequest, NextResponse } from "next/server";
import { getSalaryResults } from "@/lib/salary-query";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const results = await getSalaryResults(params);

  return NextResponse.json(results);
}
