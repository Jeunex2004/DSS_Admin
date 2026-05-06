import { NextResponse } from 'next/server';
import { mockCountries } from '@/lib/mockData';

export async function GET() {
  return NextResponse.json(mockCountries);
}
