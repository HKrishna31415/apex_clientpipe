import React from 'react';
import { Client, PipelineStage } from '../types';
import ClientCard from './ClientCard';
import { MARKET_LOGISTICS_DATA, FREIGHT_COST_PER_KM } from '../constants';

interface KanbanColumnProps {
  stage: PipelineStage;
  clients: Client[];
  onClientSelect: (client: Client) => void;
}

const stageColorMap: { [key in PipelineStage]: string } = {
    [PipelineStage.Prospect]: "border-sky-500",
    [PipelineStage.Qualified]: "border-blue-500",
    [PipelineStage.Proposal]: "border-indigo-500",
    [PipelineStage.OnHold]: "border-amber-500",
    [PipelineStage.AwaitingFunding]: "border-orange-500",
    [PipelineStage.ClosedWon]: "border-emerald-500",
    [PipelineStage.ClosedLost]: "border-red-500",
};

const formatCurrencyShort = (value: number) => {
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(1)}B`;
    }
    if (value >= 1e6) {
        return `$${(value / 1e6).toFixed(1)}M`;
    }
    if (value >= 1e3) {
        return `$${(value / 1e3).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({ stage, clients, onClientSelect }) => {
  const totalPotential = clients.reduce((sum, client) => {
    const marketDetails = MARKET_LOGISTICS_DATA[client.marketKey];
    if (!marketDetails) return sum;

    const { costPerUnit, pricePerUnit, units } = client.potential.directSales;
    
    const freight = marketDetails.distance * FREIGHT_COST_PER_KM;
    const insuranceBasis = (costPerUnit + freight) * 1.1;
    const insurance = insuranceBasis * 0.0025;
    const cif = costPerUnit + freight + insurance;
    const duty = cif * marketDetails.dutyRate;
    const vat = (cif + duty) * marketDetails.vatRate;
    const ddp = cif + duty + vat + 500;
    
    const profit = (pricePerUnit - ddp) * units;
    return sum + profit;
  }, 0);


  return (
    <div className="w-80 md:w-96 flex-shrink-0">
      <div className={`flex items-center justify-between p-3 rounded-t-lg bg-slate-800 border-b-4 ${stageColorMap[stage]}`}>
        <h2 className="font-bold text-slate-200 tracking-wide">{stage}</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-green-400">
            {formatCurrencyShort(totalPotential)}
          </span>
          <span className="text-sm font-bold bg-slate-700 text-slate-300 rounded-full px-2.5 py-1">
            {clients.length}
          </span>
        </div>
      </div>
      <div className="p-3 bg-slate-800/50 rounded-b-lg h-full space-y-4">
        {clients.length > 0 ? (
          clients.map((client) => <ClientCard key={client.id} client={client} onSelect={onClientSelect} />)
        ) : (
          <div className="text-center py-16 text-slate-500 text-sm italic">
            No clients in this stage.
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;