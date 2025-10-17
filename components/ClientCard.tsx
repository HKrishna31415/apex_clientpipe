import React, { useState } from 'react';
import { Client, CompanyType } from '../types';
import { MARKET_LOGISTICS_DATA, FREIGHT_COST_PER_KM } from '../constants';

interface ClientCardProps {
  client: Client;
  onSelect: (client: Client) => void;
}

const companyTypeStyles: { [key in CompanyType]: { bg: string; text: string; } } = {
  [CompanyType.Public]: { bg: 'bg-sky-500/10', text: 'text-sky-400' },
  [CompanyType.Private]: { bg: 'bg-purple-500/10', text: 'text-purple-400' },
  [CompanyType.Government]: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
};

const Logo: React.FC<{ client: Client }> = ({ client }) => {
  const [logoError, setLogoError] = useState(false);
  const logoUrl = client.logoUrl || `https://www.google.com/s2/favicons?domain=${client.domain}&sz=128`;
  const initials = client.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  if (logoError) {
    return (
      <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-600 group-hover:border-purple-500 transition-colors">
        <span className="text-slate-300 font-bold text-lg">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={`${client.name} logo`}
      className="h-12 w-12 rounded-full bg-white object-contain p-0.5 border-2 border-slate-600 group-hover:border-purple-500 transition-colors"
      onError={() => setLogoError(true)}
    />
  );
};


const ClientCard: React.FC<ClientCardProps> = ({ client, onSelect }) => {
  const typeStyle = companyTypeStyles[client.companyType];
  
  const marketDetails = MARKET_LOGISTICS_DATA[client.marketKey];
  let totalPotential = 0;

  if (marketDetails) {
    const { costPerUnit, pricePerUnit, units } = client.potential.directSales;
    const freight = marketDetails.distance * FREIGHT_COST_PER_KM;
    const insuranceBasis = (costPerUnit + freight) * 1.1;
    const insurance = insuranceBasis * 0.0025;
    const cif = costPerUnit + freight + insurance;
    const duty = cif * marketDetails.dutyRate;
    const vat = (cif + duty) * marketDetails.vatRate;
    const ddp = cif + duty + vat + 500;
    totalPotential = (pricePerUnit - ddp) * units;
  }


  return (
    <button
      onClick={() => onSelect(client)}
      className="w-full bg-slate-800 rounded-lg shadow-lg text-left overflow-hidden group hover:scale-[1.03] hover:shadow-xl hover:shadow-purple-500/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-purple-500 transition-all duration-300"
      aria-label={`View details for ${client.name}`}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <Logo client={client} />
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${typeStyle.bg} ${typeStyle.text}`}>
            {client.companyType.toUpperCase()}
          </span>
        </div>

        <h3 className="font-bold text-lg text-slate-100 truncate">{client.name}</h3>
        <p className="text-2xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          {formatCurrency(totalPotential)}
        </p>
      </div>
    </button>
  );
};

export default ClientCard;