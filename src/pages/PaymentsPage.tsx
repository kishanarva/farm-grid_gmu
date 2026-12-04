import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import {
  FarmerPaymentItem,
  getLoggedInFarmer,
  getPaymentsForFarmer,
  markInvoicePaid,
} from '../utils/session';

export const PaymentsPage: React.FC = () => {
  const [farmerName, setFarmerName] = useState(() => getLoggedInFarmer());
  const [payments, setPayments] = useState<FarmerPaymentItem[]>(() =>
    getPaymentsForFarmer(getLoggedInFarmer())
  );

  useEffect(() => {
    const handleSync = () => {
      const nextFarmer = getLoggedInFarmer();
      setFarmerName(nextFarmer);
      setPayments(getPaymentsForFarmer(nextFarmer));
    };
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  const markPaid = (id: string) => {
    markInvoicePaid(id);
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p)));
  };

  const totalPaid = payments
    .filter((p) => p.status === 'Paid')
    .reduce((acc, p) => acc + p.amount, 0);
  const totalDue = payments
    .filter((p) => p.status === 'Due')
    .reduce((acc, p) => acc + p.amount, 0);

  return (
    <DashboardLayout
      title="Payment"
      headerRight={
        <span className="px-3.5 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
          Account: {farmerName}
        </span>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Total Paid</div>
          <div className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
            ₹{totalPaid.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Pending Due</div>
          <div className="font-headline text-headline-lg text-warning tabular-nums mt-1">
            ₹{totalDue.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Payment Method</div>
          <div className="font-headline text-headline-md text-light-on-surface mt-1">
            UPI · Auto-Escrow
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low text-label-md font-label text-light-on-surface-variant">
              <th className="py-3.5 px-4">Invoice</th>
              <th className="py-3.5 px-4">Equipment</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Duration</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40 text-body-md">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-light-on-surface-variant">
                  No invoices yet. Book equipment to generate invoices.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 px-4 font-mono text-mono-sm">{p.id}</td>
                  <td className="py-3.5 px-4 font-label text-label-lg">{p.equipment}</td>
                  <td className="py-3.5 px-4 tabular-nums">{p.date}</td>
                  <td className="py-3.5 px-4 tabular-nums">{p.hours} hrs</td>
                  <td className="py-3.5 px-4 font-title text-title-md tabular-nums">
                    ₹{p.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-3 py-1 rounded-full font-label text-label-sm ${
                        p.status === 'Paid'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {p.status === 'Due' ? (
                      <button
                        type="button"
                        onClick={() => markPaid(p.id)}
                        className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                      >
                        Pay Now
                      </button>
                    ) : (
                      <span className="text-label-sm text-light-on-surface-variant">Settled</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
};

