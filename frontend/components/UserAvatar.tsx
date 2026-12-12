'use client';

import { useState } from 'react';

interface UserAvatarProps {
  src?: string | null;
  alt?: string;
  sizeClass?: string;
}

export default function UserAvatar({
  src,
  alt = 'Profil rasmi',
  sizeClass = 'w-8 h-8',
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover bg-gray-200 flex-shrink-0 border border-gray-200`}
      />
    );
  }

  return (
    <span
      aria-label={alt}
      className={`${sizeClass} rounded-full bg-[#c4c4c4] flex items-center justify-center overflow-hidden flex-shrink-0 relative`}
    >
      {/* Bosh */}
      <span className="w-[36%] h-[36%] rounded-full bg-[#9b9b9b] -mt-[14%]" />
      {/* Yelkasimon yarim doira */}
      <span className="w-[74%] h-[42%] rounded-t-full bg-[#9b9b9b] absolute bottom-0" />
    </span>
  );
}