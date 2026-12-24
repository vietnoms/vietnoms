"use client";

import { useEffect, useState } from "react";
import { CLOSURE_NOTICE, isClosureNoticeActive } from "@/lib/closures";

/** Date is checked in the browser so cached pages drop the notice on time. */
export function ClosureNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(isClosureNoticeActive());
  }, []);

  if (!visible) return null;

  // z-10: the homepage hero is pulled up under the nav and would cover this otherwise.
  return (
    <div role="status" className="relative z-10 bg-brand-red px-4 py-2.5 text-center text-sm text-white">
      <span className="font-semibold">{CLOSURE_NOTICE.title}</span> {CLOSURE_NOTICE.body}
    </div>
  );
}
