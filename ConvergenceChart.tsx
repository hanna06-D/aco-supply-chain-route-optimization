import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  data: { iteration: number; cost: number }[];
}

export function ConvergenceChart({ data }: Props) {
  return (
    <div className="h-48 w-full mt-4">
      <h3 className="text-sm font-semibold text-white/70 mb-2 font-mono">Convergence</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis 
            dataKey="iteration" 
            stroke="rgba(255,255,255,0.5)" 
            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          />
          <YAxis 
            stroke="rgba(255,255,255,0.5)" 
            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            domain={['auto', 'auto']}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(5, 13, 26, 0.9)', borderColor: 'rgba(255,255,255,0.1)' }}
            itemStyle={{ color: '#F5A623' }}
            labelStyle={{ color: 'rgba(255,255,255,0.8)' }}
          />
          <Line 
            type="monotone" 
            dataKey="cost" 
            stroke="#F5A623" 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false} // Faster updates
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
