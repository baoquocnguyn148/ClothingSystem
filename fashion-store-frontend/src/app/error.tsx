"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6">
      <section className="max-w-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="mb-3 text-xs font-black uppercase tracking-[0.24em] text-slate-500">BN STORE</p>
        <h1 className="mb-4 text-3xl font-black uppercase tracking-wide text-slate-950">Hệ thống đang bảo trì</h1>
        <p className="mb-8 text-sm leading-6 text-slate-600">
          Một dịch vụ đang phản hồi không ổn định. Vui lòng thử lại sau ít phút, đội ngũ BN STORE đã ghi nhận sự cố.
        </p>
        <button onClick={reset} className="bg-slate-950 px-7 py-3 text-xs font-black uppercase tracking-[0.2em] text-white hover:bg-slate-800">
          Thử lại
        </button>
      </section>
    </main>
  );
}
