import React from 'react';
import { Calendar, Sun, Palmtree, Star } from 'lucide-react';

interface SeasonalityInsight {
    name: string;
    dateRange: string;
    expectationOccupancy: number; // 0-100
}

interface SeasonalityInsightsProps {
    insights: SeasonalityInsight[];
    year: number;
}

const SeasonalityInsights: React.FC<SeasonalityInsightsProps> = ({ insights, year }) => {
    
    const getIcon = (name: string) => {
        if (name.includes('Carnaval')) return <Star className="w-5 h-5 text-purple-500" />;
        if (name.includes('São João')) return <Calendar className="w-5 h-5 text-orange-500" />;
        if (name.includes('Férias')) return <Sun className="w-5 h-5 text-yellow-500" />;
        if (name.includes('Réveillon')) return <Palmtree className="w-5 h-5 text-emerald-500" />;
        return <Calendar className="w-5 h-5 text-slate-500" />;
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:col-span-3">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Sazonalidade e Eventos ({year})</h3>
                <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">Baseado em {year - 1}</span>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {insights.map((event, index) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-4 border border-slate-200 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                             <div className="bg-white p-2 rounded-lg shadow-sm">
                                {getIcon(event.name)}
                             </div>
                             <span className={`text-xs font-bold px-2 py-1 rounded text-white ${event.expectationOccupancy > 80 ? 'bg-emerald-500' : event.expectationOccupancy > 50 ? 'bg-amber-500' : 'bg-rose-500'}`}>
                                 {event.expectationOccupancy.toFixed(0)}% Ocup.
                             </span>
                        </div>
                        <h4 className="font-bold text-slate-800 mt-2">{event.name}</h4>
                        <p className="text-xs text-slate-500 mt-1">{event.dateRange}</p>
                        
                        <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${event.expectationOccupancy > 80 ? 'bg-emerald-500' : event.expectationOccupancy > 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                style={{ width: `${event.expectationOccupancy}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SeasonalityInsights;
