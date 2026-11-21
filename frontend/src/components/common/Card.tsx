import React from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

const Card: React.FC<Props> = ({ children, className = '', onClick, hover = false }) => (
  <div
    className={`bg-white rounded-xl shadow-sm border border-gray-100 ${hover ? 'hover:shadow-md hover:border-gray-200 transition-all cursor-pointer' : ''} ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

export default Card;
