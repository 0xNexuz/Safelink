
import React from 'react';
import { RiskLevel } from '../types';

interface Props {
  level: RiskLevel;
}

const RiskBadge: React.FC<Props> = ({ level }) => {
  const styles = {
    [RiskLevel.SAFE]: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    [RiskLevel.LOW]: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    [RiskLevel.MEDIUM]: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    [RiskLevel.HIGH]: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    [RiskLevel.CRITICAL]: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${styles[level]}`}>
      {level}
    </span>
  );
};

export default RiskBadge;
