import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { branchIntelligenceAPI } from '../../../services/api';

const PDF_REPORTS = [
  { label: 'Sales Report', value: 'sales_report' },
  { label: 'Revenue Report', value: 'revenue_report' },
  { label: 'Branch Performance Report', value: 'branch_performance_report' },
];

const EXCEL_REPORTS = [
  { label: 'Orders Data', value: 'orders_data' },
  { label: 'Customer Analytics', value: 'customer_analytics' },
  { label: 'Product Performance', value: 'product_performance' },
  { label: 'Revenue Data', value: 'revenue_data' },
];

const buildParams = (filters, reportType) => ({
  reportType,
  startDate: filters.startDate,
  endDate: filters.endDate,
  orderStatus: filters.orderStatus || undefined,
  cakeCategory: filters.cakeCategory || undefined,
  paymentMethod: filters.paymentMethod || undefined,
  deliveryType: filters.deliveryType || undefined,
  customerType: filters.customerType || undefined,
});

const parseFilename = (headers, fallbackName) => {
  const disposition = headers?.['content-disposition'] || headers?.get?.('content-disposition');
  if (!disposition) return fallbackName;
  const matched = disposition.match(/filename="?([^"]+)"?/i);
  return matched?.[1] || fallbackName;
};

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

export default function BranchExportActions({ branchId, filters }) {
  const [pdfReportType, setPdfReportType] = useState(PDF_REPORTS[0].value);
  const [excelReportType, setExcelReportType] = useState(EXCEL_REPORTS[0].value);
  const [loadingType, setLoadingType] = useState('');

  const exportPdf = async () => {
    if (!branchId) return;
    setLoadingType('pdf');
    try {
      const response = await branchIntelligenceAPI.exportPdf(branchId, buildParams(filters, pdfReportType));
      const filename = parseFilename(response.headers, `branch-report-${pdfReportType}.pdf`);
      triggerDownload(response.data, filename);
    } finally {
      setLoadingType('');
    }
  };

  const exportExcel = async () => {
    if (!branchId) return;
    setLoadingType('excel');
    try {
      const response = await branchIntelligenceAPI.exportExcel(branchId, buildParams(filters, excelReportType));
      const filename = parseFilename(response.headers, `branch-data-${excelReportType}.csv`);
      triggerDownload(response.data, filename);
    } finally {
      setLoadingType('');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
      <h3 className="font-semibold text-gray-900 mb-4">Export Reports</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Export PDF</p>
          <select
            value={pdfReportType}
            onChange={(event) => setPdfReportType(event.target.value)}
            className="input-field text-sm mb-3"
          >
            {PDF_REPORTS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportPdf}
            disabled={!branchId || loadingType === 'pdf'}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <FileText size={14} /> {loadingType === 'pdf' ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>

        <div className="rounded-xl border border-gray-100 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Export Excel</p>
          <select
            value={excelReportType}
            onChange={(event) => setExcelReportType(event.target.value)}
            className="input-field text-sm mb-3"
          >
            {EXCEL_REPORTS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportExcel}
            disabled={!branchId || loadingType === 'excel'}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <FileSpreadsheet size={14} /> {loadingType === 'excel' ? 'Exporting...' : 'Export Excel'}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
        <Download size={14} />
        Exports include selected branch filters (date range, status, category, payment, delivery type, customer type).
      </div>
    </div>
  );
}

