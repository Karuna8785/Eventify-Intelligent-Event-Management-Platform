import React from 'react';
import { Clock } from 'lucide-react';
import { formatTimeUntil } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';

export function UpcomingCountdownBadge({ startDate }) {
  if (!startDate) return null;
  return (
    <Badge variant="soft">
      <Clock size={12} /> {formatTimeUntil(startDate)}
    </Badge>
  );
}
