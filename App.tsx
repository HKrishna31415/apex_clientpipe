
import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import KanbanBoard from './components/KanbanBoard';
import { MOCK_CLIENTS, MARKET_LOGISTICS_DATA, FREIGHT_COST_PER_KM } from './constants';
import { Client, CompanyType, AttachedFile } from './types';
import FilterControls, { SortOption, Filters } from './components/FilterControls';
import ClientModal from './components/ClientModal';

const calculateTotalPotential = (client: Client) => {
    const marketDetails = MARKET_LOGISTICS_DATA[client.marketKey];
    if (!marketDetails) return 0;

    const { costPerUnit, pricePerUnit, units } = client.potential.directSales; // costPerUnit is FOB
    
    // DDP Calculation
    const freight = marketDetails.distance * FREIGHT_COST_PER_KM;
    const insuranceBasis = (costPerUnit + freight) * 1.1;
    const insurance = insuranceBasis * 0.0025;
    const cif = costPerUnit + freight + insurance;
    const duty = cif * marketDetails.dutyRate;
    const vat = (cif + duty) * marketDetails.vatRate;
    const ddp = cif + duty + vat + 500; // 500 is fixed port fees
    
    const profitPerUnit = pricePerUnit - ddp;
    return profitPerUnit * units;
};


const App: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [sortOption, setSortOption] = useState<SortOption>('potential-desc');
  const [filters, setFilters] = useState<Filters>({
    companyType: 'all',
    country: 'all',
  });
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const countriesByRegion = useMemo(() => {
    const countryToRegionMap: { [country: string]: string } = {
        'USA': 'North America',
        'UAE': 'Middle East',
        'Brazil': 'South America',
        'Pakistan': 'South Asia',
        'India': 'South Asia',
        'Qatar': 'Middle East',
        'Saudi Arabia': 'Middle East',
        'Azerbaijan': 'Central Asia',
        'Bahrain': 'Middle East',
        'Kuwait': 'Middle East',
        'Italy': 'Europe',
        'Jordan': 'Middle East',
        'Oman': 'Middle East',
        'Lebanon': 'Middle East',
        'Uzbekistan': 'Central Asia',
        'Turkey': 'Europe',
    };

    const countrySet = new Set(clients.map(c => {
      const parts = c.location.split(', ');
      return parts.length > 1 ? parts[1] : 'Unknown';
    }));

    const regions: { [region: string]: string[] } = {};

    Array.from(countrySet).sort().forEach(country => {
        if (country === 'Unknown') return;
        const region = countryToRegionMap[country] || 'Other';
        if (!regions[region]) {
            regions[region] = [];
        }
        regions[region].push(country);
    });

    // Sort regions alphabetically
    // FIX: The `reduce` function's initial value `{}` can cause an overly narrow type inference for the accumulator, resulting in `unknown` for the final computed value.
    // By adding a generic type argument, we explicitly define the return type, resolving cascading type errors.
    return Object.keys(regions).sort().reduce<{[key: string]: string[]}>((acc, region) => {
        return { ...acc, [region]: regions[region] };
    }, {});

  }, [clients]);

  const filteredAndSortedClients = useMemo(() => {
    let processedClients = [...clients];

    // Filtering
    if (filters.companyType !== 'all') {
      processedClients = processedClients.filter(c => c.companyType === filters.companyType);
    }
    if (filters.country !== 'all') {
      processedClients = processedClients.filter(c => c.location.endsWith(filters.country));
    }

    // Sorting
    switch (sortOption) {
      case 'potential-desc':
        processedClients.sort((a, b) => calculateTotalPotential(b) - calculateTotalPotential(a));
        break;
      case 'potential-asc':
        processedClients.sort((a, b) => calculateTotalPotential(a) - calculateTotalPotential(b));
        break;
      case 'name-asc':
        processedClients.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return processedClients;
  }, [clients, filters, sortOption]);

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
  };

  const handleCloseModal = () => {
    setSelectedClient(null);
  };

  const handleAddAttachment = (clientId: number, newAttachment: AttachedFile) => {
    const updatedClients = clients.map(client => {
      if (client.id === clientId) {
        const updatedClient = {
          ...client,
          attachments: [...(client.attachments || []), newAttachment],
        };
        // Also update the selected client state if it's the one being modified
        if (selectedClient && selectedClient.id === clientId) {
          setSelectedClient(updatedClient);
        }
        return updatedClient;
      }
      return client;
    });
    setClients(updatedClients);
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-gradient-to-br from-slate-900 to-slate-950 text-white font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8">
        <FilterControls
          sortOption={sortOption}
          filters={filters}
          onSortChange={setSortOption}
          onFilterChange={setFilters}
          countriesByRegion={countriesByRegion}
        />
        <KanbanBoard clients={filteredAndSortedClients} onClientSelect={handleClientSelect} />
      </main>
      {selectedClient && <ClientModal client={selectedClient} onClose={handleCloseModal} onAddAttachment={handleAddAttachment} />}
    </div>
  );
};

export default App;
