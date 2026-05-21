import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[#f5f5f5] border-t border-gray-200 pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2">
            <div className="text-xl font-black tracking-widest uppercase mb-4">BN STORE</div>
            <p className="text-[13px] text-gray-500 leading-relaxed max-w-xs">
              We are not just a clothing brand, we are a lifestyle. Join the dreamers.
            </p>
          </div>
          <div>
            <h4 className="text-[11px] font-extrabold tracking-widest uppercase mb-5">Khám phá</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-[13px] text-gray-500 hover:text-black">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-[13px] text-gray-500 hover:text-black">
                  Sản phẩm
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-[13px] text-gray-500 hover:text-black">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] font-extrabold tracking-widest uppercase mb-5">Hỗ trợ</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/account" className="text-[13px] text-gray-500 hover:text-black">
                  Tài khoản
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="text-[13px] text-gray-500 hover:text-black">
                  Thanh toán
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[13px] text-gray-500 hover:text-black">
                  Admin Area
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200 pt-6 flex justify-between items-center text-xs text-gray-500">
          <p>&copy; 2026 BN STORE. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
