import { NextResponse } from 'next/server';
import { kpiDefinitions } from '@/lib/mockData';

export async function GET() {
  return NextResponse.json(kpiDefinitions);
}
