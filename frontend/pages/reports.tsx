import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '../src/services/api';

export default function ReportsPage() {
  const [revenue, setRevenue] = useState<any[]>([]);
  const [spenders, setSpenders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const load = async () => {
      const [rev, top] = await Promise.all([
        apiGet('/api/reports/sql/daily-revenue?days=7'),
        apiGet('/api/reports/sql/top-spenders?limit=3')
      ]);
      setRevenue(rev.data || []);
      setSpenders(top.data || []);
      setLoading(false);
    };
    load();
  }, []);
  const money = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return `Rs ${String(value)}`;
    return `Rs ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)}`;
  };

  const revenueStats = useMemo(() => {
    const rows = revenue || [];
    const max = rows.reduce((m, r) => Math.max(m, Number(r.revenue || 0)), 0);
    const sum = rows.reduce((s, r) => s + Number(r.revenue || 0), 0);
    return { max, sum, days: rows.length };
  }, [revenue]);

  return (
    <main>
      <h1 className="pageTitle">Reports</h1>

      {loading ? (
        <div className="reportsEmpty">Loading...</div>
      ) : (
        <>
          <div className="reportsSummary">
            <div className="reportsSummaryItem">
              <span className="reportsSummaryLabel">Days</span>
              <span className="reportsSummaryValue">{revenueStats.days || 0}</span>
            </div>
            <div className="reportsSummaryItem">
              <span className="reportsSummaryLabel">Total revenue</span>
              <span className="reportsSummaryValue">{money(revenueStats.sum)}</span>
            </div>
          </div>

          <div className="reportsGrid">
            <section className="reportCard">
              <div className="reportCardHeader">
                <div>
                  <div className="reportCardTitle">Daily Revenue</div>
                  <div className="reportCardSubTitle">Last 7 days</div>
                </div>
                <div className="reportCardHeaderRight">{money(revenueStats.sum)}</div>
              </div>

              {revenue.length === 0 ? (
                <div className="reportsEmptyInner">No data</div>
              ) : (
                <div className="reportTable">
                  {revenue.map((r) => {
                    const value = Number(r.revenue || 0);
                    const pct = revenueStats.max > 0 ? Math.round((value / revenueStats.max) * 100) : 0;
                    return (
                      <div key={String(r.day)} className="reportRow">
                        <div className="reportDay">{String(r.day)}</div>
                        <div className="reportBarWrap">
                          <div className="reportBar" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="reportValue">{money(value)}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="reportCard">
              <div className="reportCardHeader">
                <div>
                  <div className="reportCardTitle">Top Spenders</div>
                  <div className="reportCardSubTitle">Top 3 customers</div>
                </div>
              </div>

              {spenders.length === 0 ? (
                <div className="reportsEmptyInner">No data</div>
              ) : (
                <div className="spenderList">
                  {spenders.map((s, idx) => (
                    <div key={String(s.id)} className="spenderRow">
                      <div className="spenderRank">{idx + 1}</div>
                      <div className="spenderMain">
                        <div className="spenderEmail">{String(s.email)}</div>
                        <div className="spenderSub">Customer ID: {String(s.id)}</div>
                      </div>
                      <div className="spenderAmount">{money(s.total_spent)}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
