export function AnnouncementBar() {
  return (
    <div className="bg-black text-white text-xs font-semibold tracking-widest uppercase py-2">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        {/* Left: BỘ CỬA HÀNG */}
        <div className="flex items-center gap-2">
          <span className="text-yellow-400">◆</span>
          <span>BỘ CỬA HÀNG</span>
        </div>
        
        {/* Center: BN STORE */}
        <div className="text-center">
          <span>BN STORE — FOR DREAMERS ONLY</span>
        </div>
        
        {/* Right: GIẢM GIÁ ĐẾN 50% */}
        <div className="flex items-center gap-2">
          <span>GIẢM GIÁ ĐẾN 50%</span>
          <span className="text-yellow-400">◆</span>
        </div>
      </div>
    </div>
  );
}
