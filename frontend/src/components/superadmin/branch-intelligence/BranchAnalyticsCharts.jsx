const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(value || 0);

const formatCount = (value) => new Intl.NumberFormat('en-IN').format(value || 0);

const ChartCard = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
    <h3 className="font-semibold text-gray-900">{title}</h3>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    <div className="mt-4">{children}</div>
  </div>
);

const HorizontalBarList = ({ rows, valueKey, labelKey, colorClass = 'bg-rose-500', valueFormatter = (value) => value }) => {
  const max = Math.max(1, ...rows.map((row) => Number(row[valueKey]) || 0));
  return (
    <div className="space-y-2">
      {rows.map((row) => {
        const value = Number(row[valueKey]) || 0;
        const width = Math.max(2, Math.round((value / max) * 100));
        return (
          <div key={row[labelKey]} className="grid grid-cols-[120px_1fr_110px] items-center gap-2 text-xs">
            <span className="truncate text-gray-600">{row[labelKey]}</span>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${width}%` }} />
            </div>
            <span className="text-right font-medium text-gray-800">{valueFormatter(value)}</span>
          </div>
        );
      })}
    </div>
  );
};

export default function BranchAnalyticsCharts({ charts }) {
  if (!charts) return null;

  const dailySalesRows = (charts.dailySales || []).slice(-14).map((row) => ({
    label: row.date,
    value: row.sales || 0,
  }));

  const monthlyRevenueRows = (charts.monthlyRevenue || []).map((row) => ({
    label: row.month,
    value: row.revenue || 0,
  }));

  const bestSellingRows = (charts.bestSellingCakes || []).map((row) => ({
    label: row.cakeName,
    quantity: row.quantity || 0,
    revenue: row.revenue || 0,
  }));

  const customerGrowthRows = (charts.customerGrowth || []).slice(-14).map((row) => ({
    label: row.date,
    newCustomers: row.newCustomers || 0,
    returningCustomers: row.returningCustomers || 0,
  }));

  const orderTrendRows = (charts.orderTrends || []).slice(-14);
  const peakHours = (charts.peakOrderingTimes?.byHour || []).filter((item) => item.orders > 0);
  const peakDays = charts.peakOrderingTimes?.byDay || [];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <ChartCard title="Daily Sales" subtitle="Day-wise sales for selected branch">
        {dailySalesRows.length ? (
          <HorizontalBarList
            rows={dailySalesRows}
            valueKey="value"
            labelKey="label"
            colorClass="bg-blue-500"
            valueFormatter={(value) => formatCurrency(value)}
          />
        ) : (
          <p className="text-sm text-gray-500">No daily sales data.</p>
        )}
      </ChartCard>

      <ChartCard title="Monthly Revenue" subtitle="Month-wise revenue trend">
        {monthlyRevenueRows.length ? (
          <HorizontalBarList
            rows={monthlyRevenueRows}
            valueKey="value"
            labelKey="label"
            colorClass="bg-emerald-500"
            valueFormatter={(value) => formatCurrency(value)}
          />
        ) : (
          <p className="text-sm text-gray-500">No monthly revenue data.</p>
        )}
      </ChartCard>

      <ChartCard title="Best-Selling Cakes" subtitle="Top cakes by quantity and revenue">
        {bestSellingRows.length ? (
          <div className="space-y-3">
            {bestSellingRows.map((row) => (
              <div key={row.label} className="rounded-xl border border-gray-100 p-3">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-gray-900">{row.label}</p>
                  <p className="text-xs text-gray-500">{formatCount(row.quantity)} sold</p>
                </div>
                <p className="text-xs text-emerald-600 font-semibold">{formatCurrency(row.revenue)} revenue</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No product performance data.</p>
        )}
      </ChartCard>

      <ChartCard title="Customer Growth" subtitle="New vs returning customers over time">
        {customerGrowthRows.length ? (
          <div className="space-y-2">
            {customerGrowthRows.map((row) => {
              const total = Math.max(1, row.newCustomers + row.returningCustomers);
              const newWidth = Math.round((row.newCustomers / total) * 100);
              const returningWidth = 100 - newWidth;

              return (
                <div key={row.label} className="grid grid-cols-[90px_1fr_72px] items-center gap-2">
                  <span className="text-xs text-gray-600">{row.label}</span>
                  <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden flex">
                    <div className="h-full bg-cyan-500" style={{ width: `${newWidth}%` }} />
                    <div className="h-full bg-violet-500" style={{ width: `${returningWidth}%` }} />
                  </div>
                  <span className="text-xs text-right text-gray-700">{row.newCustomers}/{row.returningCustomers}</span>
                </div>
              );
            })}
            <p className="text-xs text-gray-500 mt-2">Legend: <span className="text-cyan-600">New</span> / <span className="text-violet-600">Returning</span></p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No customer growth data.</p>
        )}
      </ChartCard>

      <ChartCard title="Order Trends" subtitle="Completed, pending, cancelled over time">
        {orderTrendRows.length ? (
          <div className="space-y-2">
            {orderTrendRows.map((row) => (
              <div key={row.date} className="grid grid-cols-[88px_1fr_1fr_1fr] gap-2 text-xs items-center">
                <span className="text-gray-600">{row.date}</span>
                <span className="rounded-md bg-green-50 text-green-700 px-2 py-1 text-center">{row.completed || 0}</span>
                <span className="rounded-md bg-amber-50 text-amber-700 px-2 py-1 text-center">{row.pending || 0}</span>
                <span className="rounded-md bg-red-50 text-red-700 px-2 py-1 text-center">{row.cancelled || 0}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No order trend data.</p>
        )}
      </ChartCard>

      <ChartCard title="Peak Ordering Times" subtitle="Most active hours and days for orders">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase text-gray-500 mb-2">Peak Hours</p>
            {peakHours.length ? (
              <HorizontalBarList
                rows={peakHours.map((item) => ({ ...item, hourLabel: item.label }))}
                valueKey="orders"
                labelKey="hourLabel"
                colorClass="bg-indigo-500"
                valueFormatter={(value) => `${formatCount(value)} orders`}
              />
            ) : (
              <p className="text-sm text-gray-500">No hourly order data.</p>
            )}
          </div>
          <div>
            <p className="text-xs uppercase text-gray-500 mb-2">Peak Days</p>
            {peakDays.length ? (
              <HorizontalBarList
                rows={peakDays.map((item) => ({ ...item, dayLabel: item.day }))}
                valueKey="orders"
                labelKey="dayLabel"
                colorClass="bg-fuchsia-500"
                valueFormatter={(value) => `${formatCount(value)} orders`}
              />
            ) : (
              <p className="text-sm text-gray-500">No weekly order data.</p>
            )}
          </div>
        </div>
      </ChartCard>
    </div>
  );
}

