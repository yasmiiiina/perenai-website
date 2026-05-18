import React from 'react';
import FaceScan from '../components/FaceScan/FaceScan';

export default function FaceScanPage() {
  return (
    <div className="min-h-screen bg-[#020617] p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-5xl mx-auto">
        <FaceScan />
      </div>
    </div>
  );
}
