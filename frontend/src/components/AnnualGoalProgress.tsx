import React from 'react';

interface AnnualGoalProgressProps {
    current: number;
    target: number;
    year: number;
}

const AnnualGoalProgress: React.FC<AnnualGoalProgressProps> = ({ current, target, year }) => {
    const percentage = Math.min((current / target) * 100, 100);
    const difference = target - current;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: 0,
        }).format(value);
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Progresso da Meta Anual ({year})</h3>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(current)}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-400 font-medium">Meta: {formatCurrency(target)}</p>
                    <p className="text-xs text-indigo-600 font-semibold">{percentage.toFixed(1)}% atingido</p>
                </div>
            </div>
            
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-1000 ease-out"
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
            
            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-50 flex justify-between">
                <span>Baseado no ano anterior +15%</span>
                {difference > 0 ? (
                    <span className="text-indigo-500 font-medium">Faltam {formatCurrency(difference)}</span>
                ) : (
                    <span className="text-emerald-500 font-bold">Meta atingida! 🚀</span>
                )}
            </p>
        </div>
    );
};

export default AnnualGoalProgress;
