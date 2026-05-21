import { NextResponse } from "next/server";

export function ok<T>(data: T, message?: string, init?: ResponseInit) {
  return NextResponse.json({ success: true, data, message }, init);
}

export function fail(message: string, status = 400, detail?: unknown) {
  return NextResponse.json({ success: false, message, detail }, { status });
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function toNumber(value: unknown, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}
