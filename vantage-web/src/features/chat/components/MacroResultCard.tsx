import React from 'react';
import { MealMacroSummaryDto } from '../../../../shared/types/dto/calculation.dto';

interface MacroResultCardProps {
  summary: MealMacroSummaryDto;
}

export const MacroResultCard: React.FC<MacroResultCardProps> = ({ summary }) => {
  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 mt-3 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
      <h3 className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-4">Meal Summary</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-zinc-100">{Math.round(summary.totalCalories)}</span>
          <span className="text-zinc-500 text-xs uppercase">Calories</span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-zinc-100">{Math.round(summary.totalProtein)}g</span>
          <span className="text-zinc-500 text-xs uppercase">Protein</span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-zinc-100">{Math.round(summary.totalCarbs)}g</span>
          <span className="text-zinc-500 text-xs uppercase">Carbs</span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-zinc-100">{Math.round(summary.totalFats)}g</span>
          <span className="text-zinc-500 text-xs uppercase">Fats</span>
        </div>
      </div>

      {summary.items.length > 0 && (
        <div className="mt-4 pt-4 border-t border-zinc-800/50">
          <div className="flex flex-wrap gap-2">
            {summary.items.map((item, idx) => (
              <span key={idx} className="bg-zinc-800 text-zinc-300 text-[10px] px-2 py-1 rounded-full border border-zinc-700/50">
                {item.foodName}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
