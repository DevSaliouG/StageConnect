import React from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  size?: number;
  className?: string;
}

const LoadingSpinner: React.FC<Props> = ({ size = 24, className = '' }) => (
  <div className={`flex items-center justify-center p-8 ${className}`}>
    <Loader2 size={size} className="animate-spin text-primary-600" />
  </div>
);

export default LoadingSpinner;
