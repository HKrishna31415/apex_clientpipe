
import React from 'react';
import { CompanyType } from '../types';

export type SortOption = 'potential-desc' | 'potential-asc' | 'name-asc';
export interface Filters {
  companyType: CompanyType | 'all';
  country: string | 'all';
}

interface FilterControlsProps {
  sortOption: SortOption;
  filters: Filters;
  onSortChange: (value: SortOption) => void;
  onFilterChange: (filters: Filters) => void;
  countriesByRegion: { [key: string]: string[] };
}

const FilterControls: React.FC<FilterControlsProps> = ({
  sortOption,
  filters,
  onSortChange,
  onFilterChange,
  countriesByRegion
}) => {
  
  const handleFilterChange = (key: keyof Filters, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const selectStyles = "bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition";

  return (
    <div className="mb-6 pb-4 border-b border-slate-700/50 flex flex-wrap items-center gap-4 sm:gap-6">
      <div className="flex items-center gap-2">
        <label htmlFor="sort-select" className="text-sm font-medium text-slate-400">Sort by</label>
        <select 
          id="sort-select"
          value={sortOption}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className={selectStyles}
        >
          <option value="potential-desc">Potential (High-Low)</option>
          <option value="potential-asc">Potential (Low-High)</option>
          <option value="name-asc">Name (A-Z)</option>
        </select>
      </div>
      
      <div className="flex items-center gap-2">
        <label htmlFor="type-filter" className="text-sm font-medium text-slate-400">Type</label>
        <select 
          id="type-filter"
          value={filters.companyType}
          onChange={(e) => handleFilterChange('companyType', e.target.value)}
          className={selectStyles}
        >
          <option value="all">All</option>
          {Object.values(CompanyType).map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="country-filter" className="text-sm font-medium text-slate-400">Country</label>
        <select
          id="country-filter"
          value={filters.country}
          onChange={(e) => handleFilterChange('country', e.target.value)}
          className={selectStyles}
        >
          <option value="all">All Countries</option>
          {Object.entries(countriesByRegion).map(([region, countries]) => (
            <optgroup key={region} label={region}>
              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
    </div>
  );
};

export default FilterControls;