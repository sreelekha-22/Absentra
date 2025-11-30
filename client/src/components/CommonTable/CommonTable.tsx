import React from 'react';
import './CommonTable.css';

interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface CommonTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

const CommonTable = <T extends Record<string, any>>({
  data,
  columns,
  isLoading = false,
  emptyMessage = "No records found.",
  className = "default-table",
}: CommonTableProps<T>) => {
  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!data.length) {
    return <p>{emptyMessage}</p>;
  }

  return (
    <div className="table-wrapper" style={{ overflowX: 'auto' }}>
      {/* <table className={className}> */}
      <table className='common-table'>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              {columns.map((col) => (
                <td key={String(col.key)}>
                  {col.render ? col.render(item) : item[col.key as keyof T]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CommonTable;