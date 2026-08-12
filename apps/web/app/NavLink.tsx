'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
}

export default function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  // Checks if this link matches the current page (e.g. / or /teams)
  const isActive = href === '/' 
    ? pathname === '/' 
    : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        padding: '0.75rem 1rem',
        borderRadius: '6px',
        textDecoration: 'none',
        fontWeight: 'bold',
        fontSize: '0.9rem',
        transition: 'all 0.15s ease-in-out',
        // Active = Bright Blue, Hovered = Dark Slate Highlight, Default = Transparent
        backgroundColor: isActive 
          ? '#2563eb' 
          : isHovered 
            ? '#334155' 
            : 'transparent',
        color: isActive || isHovered ? '#ffffff' : '#94a3b8',
        display: 'block',
      }}
    >
      {children}
    </Link>
  );
}