import React from 'react';
import { Line } from 'react-konva';

interface GuideLineData {
  id: string;
  points: number[];
  type: 'center' | 'align' | 'edge';
  direction: 'horizontal' | 'vertical';
}

interface SmartGuidesProps {
  guides: GuideLineData[];
  stageWidth: number;
  stageHeight: number;
}

const SmartGuides: React.FC<SmartGuidesProps> = ({ guides, stageWidth, stageHeight }) => {
  return (
    <>
      {guides.map((guide) => (
        <Line
          key={guide.id}
          points={guide.points}
          stroke={guide.type === 'center' ? '#ff0066' : '#00ff66'}
          strokeWidth={1}
          dash={guide.type === 'center' ? [5, 5] : [3, 3]}
          opacity={0.8}
          listening={false}
          perfectDrawEnabled={false}
        />
      ))}
    </>
  );
};

export default SmartGuides;
