import React, { useEffect, useState } from 'react';

interface DataStreamProps {
  initialData?: string[];
  className?: string;
}

const DataStream: React.FC<DataStreamProps> = ({ 
  initialData = [
    'CORE.SYS ... ONLINE',
    'NET.LINK ... STABLE', 
    'PWR.GRID ... 98.7%',
    'SEC.PROT ... ACTIVE'
  ],
  className = ''
}) => {
  const [data, setData] = useState<string[]>(initialData);

  useEffect(() => {
    const updateData = () => {
      if (Math.random() > 0.7) {
        const newEntry = `[${new Date().toTimeString().split(' ')[0]}] ${
          ['Processing', 'Analyzing', 'Computing', 'Scanning'][Math.floor(Math.random() * 4)]
        }...`;
        
        setData(prev => {
          const updated = [...prev, newEntry];
          return updated.length > 5 ? updated.slice(1) : updated;
        });
      }
    };

    const interval = setInterval(updateData, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`font-mono animate-data-scroll ${className}`} style={{ color: '#00ff88' }}>
      {data.map((line, index) => (
        <div key={index}>{line}</div>
      ))}
    </div>
  );
};

export default DataStream;