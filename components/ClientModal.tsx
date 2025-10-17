
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Client, CompanyType, PipelineStage, AttachedFile } from '../types';
import { MARKET_LOGISTICS_DATA, FREIGHT_COST_PER_KM } from '../constants';
import { 
  DollarSignIcon, 
  ForwardIcon, 
  MapPinIcon, 
  TargetIcon, 
  XIcon, 
  LinkIcon, 
  BuildingStoreIcon,
  UserIcon,
  PercentIcon,
  FileTextIcon
} from './icons';

interface ClientModalProps {
  client: Client;
  onClose: () => void;
  onAddAttachment: (clientId: number, attachment: AttachedFile) => void;
}

const companyTypeStyles: { [key in CompanyType]: { bg: string; text: string; } } = {
  [CompanyType.Public]: { bg: 'bg-sky-500/10', text: 'text-sky-400' },
  [CompanyType.Private]: { bg: 'bg-purple-500/10', text: 'text-purple-400' },
  [CompanyType.Government]: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
};

const stageColorMap: { [key in PipelineStage]: string } = {
    [PipelineStage.Prospect]: "text-sky-400",
    [PipelineStage.Qualified]: "text-blue-400",
    [PipelineStage.Proposal]: "text-indigo-400",
    [PipelineStage.OnHold]: "text-amber-400",
    [PipelineStage.AwaitingFunding]: "text-orange-400",
    [PipelineStage.ClosedWon]: "text-emerald-400",
    [PipelineStage.ClosedLost]: "text-red-400",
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
      <div className="h-16 w-16 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-600">
        <span className="text-slate-300 font-bold text-2xl">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={`${client.name} logo`}
      className="h-16 w-16 rounded-full bg-white object-contain p-1 border-2 border-slate-600"
      onError={() => setLogoError(true)}
    />
  );
};

const InfoBlock: React.FC<{ icon: React.ReactNode; label: string; children: React.ReactNode }> = ({ icon, label, children }) => (
  <div className="flex items-start space-x-4">
    <div className="flex-shrink-0 h-6 w-6 mt-1">{icon}</div>
    <div>
      <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
      <div className="text-base text-slate-200">{children}</div>
    </div>
  </div>
);


const ClientModal: React.FC<ClientModalProps> = ({ client, onClose, onAddAttachment }) => {
  const [showCostDetails, setShowCostDetails] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const typeStyle = companyTypeStyles[client.companyType];
  const stageStyle = stageColorMap[client.stage];

  const directSales = client.potential.directSales;
  const leaseModel = client.potential.leaseModel;

  const costBreakdown = useMemo(() => {
    const marketDetails = MARKET_LOGISTICS_DATA[client.marketKey];
    if (!marketDetails) return null;

    const fobCost = directSales.costPerUnit;
    const freight = marketDetails.distance * FREIGHT_COST_PER_KM;
    const insuranceBasis = (fobCost + freight) * 1.1;
    const insurance = insuranceBasis * 0.0025;
    const cif = fobCost + freight + insurance;
    const duty = cif * marketDetails.dutyRate;
    const vat = (cif + duty) * marketDetails.vatRate;
    const portFees = 500;
    const ddp = cif + duty + vat + portFees;
    
    const profitPerUnit = directSales.pricePerUnit - ddp;
    const totalProfit = profitPerUnit * directSales.units;

    return { marketDetails, fobCost, freight, insurance, cif, duty, vat, portFees, ddp, profitPerUnit, totalProfit };
  }, [client]);

  const totalLeaseValue = leaseModel.monthlyLease * leaseModel.termMonths * leaseModel.units;

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newAttachment: AttachedFile = {
        name: file.name,
        // Create a temporary blob URL to make the link work without a backend
        url: URL.createObjectURL(file),
        // For simplicity, default to 'Other'. A more complex UI could allow selection.
        type: 'Other', 
        uploadedAt: new Date().toISOString().split('T')[0], // e.g., '2024-10-24'
      };
      onAddAttachment(client.id, newAttachment);

      // Reset file input to allow selecting the same file again if needed
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  if (!costBreakdown) {
    return (
       <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
        <div className="bg-slate-800 p-8 rounded-lg text-center">
          <p className="text-red-400">Error: Market logistics data not found for this client.</p>
          <button onClick={onClose} className="mt-4 bg-purple-600 px-4 py-2 rounded-lg">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-[fadeIn_0.3s_ease-out]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
    >
      <div 
        className="bg-slate-800/80 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl shadow-purple-500/10 flex flex-col animate-[scaleUp_0.3s_ease-out_forwards] transform-gpu"
        onClick={(e) => e.stopPropagation()}
        style={{ transformOrigin: 'center' }}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <Logo client={client} />
            <div>
              <h2 id="client-modal-title" className="font-black text-2xl text-slate-100">{client.name}</h2>
              <div className="flex items-center gap-x-3 mt-1">
                 <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${typeStyle.bg} ${typeStyle.text}`}>
                    {client.companyType}
                 </span>
                 <span className={`text-sm font-bold ${stageStyle}`}>{client.stage}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 -m-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          <InfoBlock icon={<TargetIcon className="text-blue-400"/>} label="Demand">
            <p>{client.demand}</p>
          </InfoBlock>

          <InfoBlock icon={<DollarSignIcon className="text-purple-400"/>} label="Potential Value (Direct Sales Profit)">
            <div>
              <p className="font-bold text-lg mb-4">{formatCurrency(costBreakdown.totalProfit)}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Direct Sales Box */}
                  <div className="bg-slate-900/70 p-4 rounded-lg border border-slate-700">
                      <h4 className="font-bold text-blue-400 mb-3 text-base">Direct Sales Model</h4>
                      <ul className="space-y-2 text-sm">
                          <li className="flex justify-between"><span className="text-slate-400">Units:</span><span className="font-semibold text-slate-200">{directSales.units.toLocaleString()}</span></li>
                          <li className="flex justify-between"><span className="text-slate-400">Sell Price/Unit:</span><span className="font-semibold text-slate-200">{formatCurrency(directSales.pricePerUnit)}</span></li>
                          <li className="flex justify-between"><span className="text-slate-400">Landed Cost/Unit:</span><span className="font-semibold text-slate-200">{formatCurrency(costBreakdown.ddp)}</span></li>
                          <li className="flex justify-between pt-2 border-t border-slate-700"><span className="text-slate-400 font-bold">Profit/Unit:</span><span className="font-bold text-blue-300">{formatCurrency(costBreakdown.profitPerUnit)}</span></li>
                      </ul>
                  </div>
                  {/* Lease Model Box */}
                  <div className="bg-slate-900/70 p-4 rounded-lg border border-slate-700">
                      <h4 className="font-bold text-green-400 mb-3 text-base">Lease Model</h4>
                      <ul className="space-y-2 text-sm">
                          <li className="flex justify-between"><span className="text-slate-400">Units:</span><span className="font-semibold text-slate-200">{leaseModel.units.toLocaleString()}</span></li>
                          <li className="flex justify-between"><span className="text-slate-400">Monthly/Unit:</span><span className="font-semibold text-slate-200">{formatCurrency(leaseModel.monthlyLease)}</span></li>
                          <li className="flex justify-between"><span className="text-slate-400">Term:</span><span className="font-semibold text-slate-200">{leaseModel.termMonths} months</span></li>
                          <li className="flex justify-between pt-2 border-t border-slate-700"><span className="text-slate-400 font-bold">Total Value:</span><span className="font-bold text-green-300">{formatCurrency(totalLeaseValue)}</span></li>
                      </ul>
                  </div>
              </div>
              <button onClick={() => setShowCostDetails(!showCostDetails)} className="text-purple-400 text-sm mt-4 hover:underline">
                {showCostDetails ? 'Hide' : 'Show'} Landed Cost Breakdown
              </button>
              {showCostDetails && (
                <div className="bg-slate-900/70 p-4 rounded-lg border border-slate-700 mt-2 animate-[fadeIn_0.3s_ease-out]">
                  <h4 className="font-bold text-purple-300 mb-3">Landed Cost (DDP) Calculation per Unit</h4>
                  <ul className="space-y-1.5 text-sm">
                    <li className="flex justify-between"><span className="text-slate-400">FOB Cost:</span><span className="font-mono">{formatCurrency(costBreakdown.fobCost)}</span></li>
                    <li className="flex justify-between"><span className="text-slate-400">Freight ({costBreakdown.marketDetails.distance.toLocaleString()} km):</span><span className="font-mono">{formatCurrency(costBreakdown.freight)}</span></li>
                    <li className="flex justify-between"><span className="text-slate-400">Insurance:</span><span className="font-mono">{formatCurrency(costBreakdown.insurance)}</span></li>
                    <li className="flex justify-between pt-2 border-t border-slate-600"><span className="font-semibold text-slate-300">CIF Price:</span><span className="font-semibold font-mono">{formatCurrency(costBreakdown.cif)}</span></li>
                    <li className="flex justify-between"><span className="text-slate-400">Import Duty ({(costBreakdown.marketDetails.dutyRate * 100).toFixed(1)}%):</span><span className="font-mono">{formatCurrency(costBreakdown.duty)}</span></li>
                    <li className="flex justify-between"><span className="text-slate-400">VAT ({(costBreakdown.marketDetails.vatRate * 100).toFixed(2)}%):</span><span className="font-mono">{formatCurrency(costBreakdown.vat)}</span></li>
                    <li className="flex justify-between"><span className="text-slate-400">Port Fees (Fixed):</span><span className="font-mono">{formatCurrency(costBreakdown.portFees)}</span></li>
                    <li className="flex justify-between pt-2 border-t border-slate-600"><span className="font-bold text-lg text-purple-300">DDP Landed Cost:</span><span className="font-bold text-lg font-mono text-purple-300">{formatCurrency(costBreakdown.ddp)}</span></li>
                  </ul>
                </div>
              )}
            </div>
          </InfoBlock>

          <InfoBlock icon={<BuildingStoreIcon className="text-cyan-400"/>} label="Known Stations">
             <p className="font-bold text-lg">{client.stationCount || 'Data not available'}</p>
          </InfoBlock>
          <InfoBlock icon={<MapPinIcon className="text-slate-500"/>} label="Location">
            <p>{client.location}</p>
          </InfoBlock>
          <InfoBlock icon={<ForwardIcon className="text-green-400"/>} label="Next Steps">
            <p className="text-slate-100 font-medium">{client.nextStep}</p>
          </InfoBlock>

          {/* Internal Details Section */}
          <div className="pt-4 border-t border-slate-700/50 space-y-6">
             <InfoBlock icon={<UserIcon className="text-yellow-400"/>} label="Deal Origin">
                <p className="font-semibold text-slate-100">{client.dealOrigin}</p>
             </InfoBlock>

             {client.payouts && client.payouts.length > 0 && (
                <InfoBlock icon={<PercentIcon className="text-orange-400"/>} label="Payouts">
                    <ul className="text-slate-200 divide-y divide-slate-700/50 max-w-sm">
                        {client.payouts.map((payout) => (
                        <li key={payout.name} className="flex justify-between items-center py-2">
                            <span>{payout.name}</span>
                            <span className="font-bold text-lg text-orange-300">{payout.percentage}%</span>
                        </li>
                        ))}
                    </ul>
                </InfoBlock>
             )}
             
             <InfoBlock icon={<FileTextIcon className="text-teal-400"/>} label="Attached Documents">
                <div className="space-y-3">
                  {client.attachments && client.attachments.length > 0 ? (
                    <ul className="bg-slate-900/70 p-3 rounded-lg border border-slate-700 divide-y divide-slate-700 max-w-md">
                      {client.attachments.map(file => (
                        <li key={file.name} className="py-2 first:pt-0 last:pb-0">
                          <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between group">
                            <div>
                                <p className="font-semibold text-blue-400 group-hover:underline">{file.name}</p>
                                <p className="text-xs text-slate-400">
                                    <span className="font-semibold">{file.type}</span> - Uploaded: {file.uploadedAt}
                                </p>
                            </div>
                            <LinkIcon className="h-4 w-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500 italic text-sm">No documents attached.</p>
                  )}
                  <button 
                    onClick={handleAttachClick}
                    className="text-sm bg-purple-600/50 text-purple-300 px-3 py-1.5 rounded-md hover:bg-purple-600/80 transition-colors">
                    Attach New File
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    aria-hidden="true"
                  />
                </div>
             </InfoBlock>

             <InfoBlock icon={<LinkIcon className="text-slate-500"/>} label="Useful Links">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <a href={`https://${client.domain}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 hover:underline transition-colors font-semibold">
                        Company Website
                    </a>
                </div>
            </InfoBlock>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleUp { from { opacity: 0.5; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

export default ClientModal;
