import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Search, Filter, ArrowUpDown } from 'lucide-react';

export interface ColumnConfig {
  key: string;
  header: string;
  isSortable?: boolean;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: Record<string, any>) => React.ReactNode;
}

interface SegmentTableProps {
  data: Record<string, any>[];
  columns: ColumnConfig[];
  searchPlaceholder?: string;
  searchKey: string; // The field to search in (e.g. 'Line' or 'Ward')
  contractors?: string[];
  filterOptions?: string[];
  filterKey?: string;
  filterLabel?: string;
}

export const SegmentTable: React.FC<SegmentTableProps> = ({
  data,
  columns,
  searchPlaceholder = 'Search...',
  searchKey,
  contractors = [],
  filterOptions,
  filterKey = 'Contractor',
  filterLabel = 'Contractor',
}) => {
  const options = filterOptions || contractors;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContractor, setSelectedContractor] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortField, setSortField] = useState<string>('Status_Sort'); // Default sorting
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Status mapping for sorting order: Not Started -> In Progress -> Completed
  const statusSortOrder = {
    'Not Started': 1,
    'In Progress': 2,
    'Completed': 3,
  };

  // Prepare data with temporary sort metrics
  const processedData = useMemo<Record<string, any>[]>(() => {
    return data.map((row) => {
      const status = row.status || 'Not Started';
      const statusOrder = statusSortOrder[status as keyof typeof statusSortOrder] || 4;
      return {
        ...row,
        Status_Sort: statusOrder,
      };
    });
  }, [data]);

  // Handle filtering
  const filteredData = useMemo(() => {
    return processedData.filter((row) => {
      const matchesSearch = String(row[searchKey] || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      
      const matchesContractor =
        selectedContractor === 'All' || String(row[filterKey] || '') === selectedContractor;
      
      const matchesStatus =
        selectedStatus === 'All' || row.status === selectedStatus;

      return matchesSearch && matchesContractor && matchesStatus;
    });
  }, [processedData, searchTerm, selectedContractor, selectedStatus, searchKey, filterKey]);

  // Handle sorting
  const sortedData = useMemo(() => {
    if (!sortField) return filteredData;

    return [...filteredData].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle null/undefined
      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      // Numeric comparison if applicable
      const numA = Number(valA);
      const numB = Number(valB);
      if (!isNaN(numA) && !isNaN(numB)) {
        return sortAsc ? numA - numB : numB - numA;
      }

      // String comparison
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      
      if (strA < strB) return sortAsc ? -1 : 1;
      if (strA > strB) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortField, sortAsc]);

  // Handle pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col space-y-4">
      {/* Table Title / Info */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
        <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">Detailed Progress List</h4>
        <span className="text-xs text-slate-400 font-mono">
          Showing {sortedData.length} of {data.length} records
        </span>
      </div>

      {/* Filters & Search Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 outline-none transition-all"
          />
        </div>

        {/* Contractor Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Filter className="w-3.5 h-3.5" />
          </span>
          <select
            value={selectedContractor}
            onChange={(e) => {
              setSelectedContractor(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-sky-500 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 outline-none cursor-pointer transition-all"
          >
            <option value="All">All {filterLabel}s</option>
            {options.map((c, i) => (
              <option key={i} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Filter className="w-3.5 h-3.5" />
          </span>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-950/60 border border-slate-800 focus:border-sky-500 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 outline-none cursor-pointer transition-all"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Not Started">Not Started</option>
          </select>
        </div>
      </div>

      {/* Table Wrapper */}
      <div className="overflow-x-auto border border-slate-800/80 rounded-lg bg-slate-950/20">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 text-slate-400 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 ${
                    col.isSortable ? 'cursor-pointer select-none hover:bg-slate-800/80 hover:text-slate-200' : ''
                  } transition-colors`}
                  onClick={() => col.isSortable && handleSort(col.key)}
                >
                  <div
                    className={`flex items-center gap-1.5 ${
                      col.align === 'right'
                        ? 'justify-end'
                        : col.align === 'center'
                        ? 'justify-center'
                        : 'justify-start'
                    }`}
                  >
                    {col.header}
                    {col.isSortable && (
                      <span className="text-slate-500">
                        {sortField === col.key ? (
                          sortAsc ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-50" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500 italic">
                  No matching records found. Try adjusting filters or search term.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-slate-800/20 transition-colors border-b border-slate-800/40"
                >
                  {columns.map((col) => {
                    const cellVal = row[col.key];
                    const alignmentClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';

                    return (
                      <td key={col.key} className={`px-4 py-3 text-slate-300 ${alignmentClass}`}>
                        {col.render ? col.render(cellVal, row) : String(cellVal ?? '')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Row */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2.5 py-1.5 rounded border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:hover:text-slate-400 font-medium transition-all"
            >
              Previous
            </button>
            <span className="px-3 py-1.5 font-mono text-slate-300 bg-slate-950 border border-slate-800 rounded">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1.5 rounded border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:hover:text-slate-400 font-medium transition-all"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
