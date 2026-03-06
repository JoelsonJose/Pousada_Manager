import React from 'react';

interface ChannelData {
    name: string;
    count: number;
    revenue: number;
    percentage: number;
}

interface ChannelRankingProps {
    channels: ChannelData[];
}

const ChannelRanking: React.FC<ChannelRankingProps> = ({ channels }) => {
    
    // Sort logic handled in Backend, but good to ensure
    const sortedChannels = [...channels].sort((a, b) => b.count - a.count);

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Ranking de Origem de Clientes</h3>
            
            <div className="space-y-4">
                {sortedChannels.length === 0 ? (
                     <div className="text-slate-400 text-sm text-center py-4">Nenhum dado disponível.</div>
                ) : (
                    sortedChannels.map((channel, index) => (
                        <div key={index} className="space-y-1">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-bold text-slate-700 flex items-center gap-2">
                                    <span className={`flex items-center justify-center w-5 h-5 rounded-full text-xs text-white ${index === 0 ? 'bg-amber-400' : index === 1 ? 'bg-slate-300' : index === 2 ? 'bg-amber-700' : 'bg-slate-200 text-slate-500'}`}>
                                        {index + 1}
                                    </span>
                                    {channel.name}
                                </span>
                                <span className="text-slate-500 text-xs">
                                    {channel.count} reservas ({channel.percentage.toFixed(1)}%)
                                </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${index === 0 ? 'bg-amber-400' : 'bg-slate-400'}`}
                                    style={{ width: `${channel.percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-slate-50">
                Top canais por volume de reservas (Conversão)
            </p>
        </div>
    );
};

export default ChannelRanking;
