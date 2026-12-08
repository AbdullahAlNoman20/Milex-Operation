// src/Pages/modules/operations/pages/Documents/PackingListPrintView.jsx
import { useParams } from 'react-router-dom';
import PrintShell from '../../components/PrintShell';
import { PrintLoading, PrintMessage, DocFooter } from '../../components/print/PrintStates';
import { usePrintDoc } from '../../hooks/usePrintDoc';
import { fmtDate } from '../../utils/printFormat';
import { getDocStatus } from '../../utils/docCompleteness';
import { packingTotals, volumetricOf } from '../../utils/chargeWeight';
import { goodsLines } from '../../utils/goodsLines';

const Party = ({ title, p = {} }) => (
  <div className="p-2 space-y-0.5 text-[11px]"><p className="font-bold">{title}</p><p>{p.companyName || '—'}</p><p>{[p.address, p.city, p.country].filter(Boolean).join(', ') || '—'}</p><p>{p.contactPhone || ''}</p></div>
);

const PackingListPrintView = () => {
  const { shipmentId } = useParams();
  const { shipment: s, docs, isLoading, error } = usePrintDoc(shipmentId, ['PACKING_LIST']);
  if (isLoading) return <PrintLoading label="Loading packing list..." />;
  const doc = docs.PACKING_LIST;
  const d = doc?.data || {};
  const rows = d.rows || [];
  const sum = (k) => rows.reduce((t, r) => t + (Number(r[k]) || 0), 0);
  const totals = packingTotals(rows);
  const showNet = s.mode !== 'IMPORT'; // imports show gross, volumetric and chargeable weight only

  return (
    <PrintShell title="Packing List" fileName={`PackingList-${shipmentId}`} docStatus={doc ? getDocStatus('PACKING_LIST', s, doc) : null}>
      {error ? <PrintMessage>{error}</PrintMessage> : !doc ? <PrintMessage tone="slate">No packing list has been created for this shipment yet.</PrintMessage> : (
        <div className="text-[11px]">
          <div className="flex flex-wrap justify-between gap-2 mb-3"><p>Packing List No: <b>{d.packingNo || '—'}</b></p><p>Shipment: <b>{s.shipmentId}</b></p><p>Invoice / AWB: <b>{s.awbNumber || s.mawb?.mawbNumber || 'Pending'}</b></p><p>Date: <b>{fmtDate(doc.createdAt)}</b></p></div>
          <div className="grid grid-cols-2 border border-slate-800 mb-3"><div className="border-r border-slate-800"><Party title={s.mode === 'EXPORT' ? 'SHIPPER / SUPPLIER' : 'SUPPLIER'} p={s.pickup} /></div><Party title="CONSIGNEE" p={s.receiver} /></div>
          <p className="mb-2">Origin: <b>{s.route?.originCity}, {s.route?.originCountry}</b> ✈ Destination: <b>{s.route?.destCity}, {s.route?.destCountry}</b></p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border border-slate-800">
              <thead><tr className="bg-slate-50 border-b border-slate-800 text-left"><th className="p-1.5">#</th><th className="p-1.5">Goods</th><th className="p-1.5 text-center">Qty</th><th className="p-1.5 text-center">L×W×H (cm)</th>{showNet && <th className="p-1.5 text-right">Net kg</th>}<th className="p-1.5 text-right">Gross kg</th><th className="p-1.5 text-right">Vol. kg</th></tr></thead>
              <tbody>
                {rows.map((r, i) => <tr key={i} className="border-b border-slate-200"><td className="p-1.5 font-semibold">{r.cartonNo}</td><td className="p-1.5">{goodsLines(r.description).length ? goodsLines(r.description).map((g, k) => <div key={k}>{g}</div>) : '—'}{r.hsCode ? <div className="text-[10px]">HS {r.hsCode}</div> : null}</td><td className="p-1.5 text-center">{r.qty}</td><td className="p-1.5 text-center">{r.lengthCm && r.widthCm && r.heightCm ? `${r.lengthCm}×${r.widthCm}×${r.heightCm}` : '—'}</td>{showNet && <td className="p-1.5 text-right">{r.netKg || '—'}</td>}<td className="p-1.5 text-right">{r.grossKg || '—'}</td><td className="p-1.5 text-right">{volumetricOf(r.lengthCm, r.widthCm, r.heightCm, 1) || '—'}</td></tr>)}
                <tr className="border-t border-slate-800 font-bold bg-slate-50"><td className="p-1.5">{rows.length} carton(s)</td><td className="p-1.5 text-right">TOTAL</td><td className="p-1.5 text-center">{sum('qty')}</td><td className="p-1.5" />{showNet && <td className="p-1.5 text-right">{sum('netKg').toFixed(2)}</td>}<td className="p-1.5 text-right">{totals.gross.toFixed(2)}</td><td className="p-1.5 text-right">{totals.volumetric.toFixed(2)}</td></tr>
                <tr className="border-t border-slate-800 font-black"><td className="p-1.5" colSpan={showNet ? 5 : 4}>CHARGEABLE WEIGHT</td><td className="p-1.5 text-right" colSpan={2}>{totals.chargeable.toFixed(2)} kg</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PrintShell>
  );
};

export default PackingListPrintView;