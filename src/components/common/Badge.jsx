import React from 'react';

export function Badge({ children, variant = 'soft', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`.trim()}>{children}</span>;
}
