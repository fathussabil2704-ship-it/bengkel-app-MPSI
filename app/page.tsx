"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, CircleAlert, Plus, Wrench, X } from "lucide-react";

type Screen = "queue" | "register" | "register-error" | "estimate" | "approval" | "status" | "handover" | "rejected";
type JobStatus = "Menunggu" | "Dikerjakan" | "Selesai";

type QueueItem = {
  id: string;
  plate: string;
  type: string;
  customer: string;
  phone: string;
  issue: string;
  status: JobStatus;
};

const initialQueue: QueueItem[] = [
  { id: "A-001", plate: "B 1234 ABC", type: "Honda Vario 160", customer: "Andi Pratama", phone: "081234567890", issue: "Mesin terasa bergetar dan perlu penggantian oli.", status: "Menunggu" },
  { id: "A-002", plate: "B 2718 KLM", type: "Yamaha NMAX 155", customer: "Rina Maharani", phone: "081298765432", issue: "Servis berkala", status: "Dikerjakan" },
  { id: "A-003", plate: "B 3926 ZKT", type: "Honda Beat 110", customer: "Dimas Saputra", phone: "081377712234", issue: "Suara berisik dari CVT", status: "Selesai" },
];

const defaultForm = {
  customer: "Andi Pratama",
  phone: "081234567890",
  plate: "B 1234 ABC",
  type: "Honda Vario 160",
  issue: "Mesin terasa bergetar dan perlu penggantian oli.",
};

const extraPrice = 60000;
const mainPrice = 120000;
const totalPrice = mainPrice + extraPrice;
const currency = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

export default function Home() {
  const [screen, setScreen] = useState<Screen>("queue");
  const [queue, setQueue] = useState(initialQueue);
  const [selected, setSelected] = useState(initialQueue[0]);
  const [form, setForm] = useState(defaultForm);
  const [rejectedExtra, setRejectedExtra] = useState(false);
  const [started, setStarted] = useState(false);

  const navigate = (next: Screen) => setScreen(next);
  const selectVehicle = (vehicle: QueueItem) => {
    setSelected(vehicle);
    setStarted(vehicle.status !== "Menunggu");
    navigate(vehicle.status === "Selesai" ? "handover" : "status");
  };
  const updateSelectedStatus = (status: JobStatus) => {
    setSelected((vehicle) => ({ ...vehicle, status }));
    setQueue((items) => items.map((item) => item.id === selected.id ? { ...item, status } : item));
  };
  const openRegistration = () => {
    setForm(defaultForm);
    setRejectedExtra(false);
    navigate("register");
  };
  const saveRegistration = () => {
    const isInvalid = !form.plate.trim();
    if (isInvalid) {
      navigate("register-error");
      return;
    }
    const newVehicle: QueueItem = { id: "A-004", ...form, type: form.type, status: "Menunggu" };
    setSelected(newVehicle);
    setQueue((items) => [newVehicle, ...items]);
    navigate("estimate");
  };
  const approve = () => {
    updateSelectedStatus("Menunggu");
    setStarted(false);
    navigate("status");
  };
  const startWork = () => {
    setStarted(true);
    updateSelectedStatus("Dikerjakan");
  };
  const finishWork = () => {
    updateSelectedStatus("Selesai");
    navigate("handover");
  };
  const confirmHandover = () => navigate("queue");

  return (
    <div className="prototype-stage">
      <div className="mobile-app">
        <AppHeader screen={screen} onBack={() => navigate(screen === "register-error" ? "register" : "queue")} />
        <StepBar screen={screen} />
        <div className="screen-content">
          {screen === "queue" && <QueueScreen queue={queue} onAdd={openRegistration} onSelect={selectVehicle} />}
          {screen === "register" && <RegisterScreen form={form} setForm={setForm} onSave={saveRegistration} onTestError={() => { setForm({ ...form, plate: "" }); navigate("register-error"); }} />}
          {screen === "register-error" && <RegisterError form={form} setForm={setForm} onFix={() => navigate("register")} />}
          {screen === "estimate" && <EstimateScreen vehicle={selected} onContinue={() => navigate("approval")} />}
          {screen === "approval" && <ApprovalScreen vehicle={selected} rejected={rejectedExtra} onReject={() => { setRejectedExtra(true); navigate("rejected"); }} onApprove={approve} />}
          {screen === "rejected" && <RejectedScreen vehicle={selected} onContinue={approve} />}
          {screen === "status" && <StatusScreen vehicle={selected} started={started} onStart={startWork} onFinish={finishWork} />}
          {screen === "handover" && <HandoverScreen vehicle={selected} rejected={rejectedExtra} onConfirm={confirmHandover} onQueue={() => navigate("queue")} />}
        </div>
      </div>
    </div>
  );
}

function AppHeader({ screen, onBack }: { screen: Screen; onBack: () => void }) {
  const title: Record<Screen, string> = {
    queue: "Daftar Antrean Servis",
    register: "Pendaftaran & Keluhan",
    "register-error": "Data Pendaftaran Kurang",
    estimate: "Estimasi Biaya",
    approval: "Persetujuan Pelanggan",
    rejected: "Tambahan Servis Ditolak",
    status: "Status Servis",
    handover: "Bukti Penyerahan",
  };
  const subtitle: Record<Screen, string> = {
    queue: "Pilih kendaraan untuk melihat status servis.",
    register: "Catat identitas kendaraan dan keluhan awal.",
    "register-error": "Pendaftaran belum dapat disimpan.",
    estimate: "Tinjau jasa dan suku cadang yang diajukan.",
    approval: "Konfirmasi item yang akan dikerjakan.",
    rejected: "Servis utama tetap dilanjutkan.",
    status: "Pantau dan perbarui progres pengerjaan.",
    handover: "Periksa rincian sebelum menyerahkan kendaraan.",
  };
  const step = screen === "queue" ? "01 / 06 · ANTREAN" : screen === "register" || screen === "register-error" ? "02 / 06 · PENDAFTARAN" : screen === "estimate" ? "03 / 06 · ESTIMASI" : screen === "approval" || screen === "rejected" ? "04 / 06 · PERSETUJUAN" : screen === "status" ? "05 / 06 · PENGERJAAN" : "06 / 06 · SERAH TERIMA";
  return (
    <header className="app-header">
      <div className="header-row">
        <div className="app-brand"><span className="brand-b">B</span><b>BENGKEL MOTOR</b></div>
        {screen !== "queue" && <button className="back-button" onClick={onBack}><ArrowLeft size={12} /> Kembali</button>}
        {screen === "queue" && <span className="operation-label">OPERASIONAL</span>}
      </div>
      <div className="step-label">{step}</div>
      <h1>{title[screen]}</h1>
      <p>{subtitle[screen]}</p>
    </header>
  );
}

function StepBar({ screen }: { screen: Screen }) {
  const current = screen === "queue" ? 0 : screen === "register" || screen === "register-error" ? 1 : screen === "estimate" ? 2 : screen === "approval" || screen === "rejected" ? 3 : screen === "status" ? 4 : 5;
  return <div className="step-bar" aria-label="Tahapan servis">{[0, 1, 2, 3, 4, 5].map((item) => <span className={item === current ? "active" : item < current ? "complete" : ""} key={item} />)}</div>;
}

function QueueScreen({ queue, onAdd, onSelect }: { queue: QueueItem[]; onAdd: () => void; onSelect: (item: QueueItem) => void }) {
  return <>
    <section className="today-card"><div><small>ANTREAN HARI INI</small><b>Selasa, 18 Agustus 2026</b></div><div><strong>{String(queue.length).padStart(2, "0")}</strong><span>kendaraan</span></div></section>
    <h2 className="section-heading">Kendaraan terdaftar</h2>
    <div className="queue-list">{queue.map((item) => <button className="vehicle-card" key={item.id} onClick={() => onSelect(item)}><div className="vehicle-top"><span className="queue-code">{item.id}</span><StatusBadge status={item.status} /></div><div className="plate-line"><strong>{item.plate}</strong><ChevronRight size={18} /></div><p>{item.type}<span> · </span>{item.customer}</p></button>)}</div>
    <BottomAction onClick={onAdd}><Plus size={14} /> Tambah Antrean</BottomAction>
  </>;
}

function RegisterScreen({ form, setForm, onSave, onTestError }: { form: typeof defaultForm; setForm: (form: typeof defaultForm) => void; onSave: () => void; onTestError: () => void }) {
  return <>
    <div className="form-kicker">ANTREAN A-001 <span>•</span> WAJIB DIISI</div>
    <form className="screen-form" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
      <Field label="Nama pelanggan" value={form.customer} onChange={(value) => setForm({ ...form, customer: value })} />
      <Field label="Nomor kontak" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
      <Field label="Nomor polisi" value={form.plate} onChange={(value) => setForm({ ...form, plate: value.toUpperCase() })} />
      <Field label="Tipe motor" value={form.type} onChange={(value) => setForm({ ...form, type: value })} />
      <Field label="Keluhan awal" value={form.issue} multiline onChange={(value) => setForm({ ...form, issue: value })} />
      <button className="test-error" type="button" onClick={onTestError}>Kosongkan nomor polisi</button>
      <BottomAction type="submit">Simpan Pendaftaran</BottomAction>
    </form>
  </>;
}

function RegisterError({ form, setForm, onFix }: { form: typeof defaultForm; setForm: (form: typeof defaultForm) => void; onFix: () => void }) {
  return <>
    <div className="error-callout"><strong>Periksa kolom wajib</strong><span>Lengkapi nomor polisi sebelum membuat estimasi.</span></div>
    <div className="screen-form error-form">
      <Field label="Nama pelanggan" value={form.customer} onChange={(value) => setForm({ ...form, customer: value })} />
      <Field label="Nomor kontak" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
      <Field label="Nomor polisi" value={form.plate} error="Nomor polisi wajib diisi." onChange={(value) => setForm({ ...form, plate: value.toUpperCase() })} />
      <Field label="Tipe motor" value={form.type} onChange={(value) => setForm({ ...form, type: value })} />
      <Field label="Keluhan awal" value={form.issue} multiline onChange={(value) => setForm({ ...form, issue: value })} />
    </div>
    <BottomAction onClick={onFix}>Perbaiki Data</BottomAction>
  </>;
}

function VehicleSummary({ vehicle }: { vehicle: QueueItem }) {
  return <section className="vehicle-summary"><div className="blue-line" /><div><small>KENDARAAN</small><strong>{vehicle.plate}</strong><b>{vehicle.type}</b><span>{vehicle.customer}</span></div><span className="summary-code">{vehicle.id}</span><span className="summary-phone">{vehicle.phone}</span></section>;
}

function EstimateScreen({ vehicle, onContinue }: { vehicle: QueueItem; onContinue: () => void }) {
  return <><VehicleSummary vehicle={vehicle} /><h2 className="section-heading">Rincian estimasi</h2><small className="sub-heading">Item / harga satuan</small><div className="item-card"><PriceRow title="Pemeriksaan getaran & ganti oli" meta="Jasa servis · 1 × Rp65.000" price={65000} /><PriceRow title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang · 1 × Rp55.000" price={55000} /><PriceRow title="Filter udara" meta="Tambahan · 1 × Rp60.000" price={60000} /></div><div className="duration-card"><strong>Estimasi pengerjaan</strong><span>± 60 menit, termasuk rekomendasi tambahan.</span></div><TotalBox label="Total estimasi" value={totalPrice} /><BottomAction onClick={onContinue}>Lanjutkan Konfirmasi</BottomAction></>;
}

function ApprovalScreen({ vehicle, rejected, onReject, onApprove }: { vehicle: QueueItem; rejected: boolean; onReject: () => void; onApprove: () => void }) {
  return <><VehicleSummary vehicle={vehicle} /><h2 className="section-heading">Pekerjaan yang diajukan</h2><div className="approval-state">Menunggu persetujuan</div><div className="item-card"><PriceRow title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price={65000} /><PriceRow title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price={55000} /><PriceRow title="Filter udara" meta="Suku cadang tambahan" price={60000} /></div><TotalBox label="Total estimasi" value={totalPrice} note="Pekerjaan utama Rp120.000 · Tambahan Rp60.000" /><p className="helper-copy">Pelanggan dapat menolak filter udara tanpa membatalkan servis utama.</p><div className="action-stack"><BottomAction onClick={onApprove}>Setujui Pekerjaan</BottomAction><button className="outline-action" onClick={onReject}><X size={14} /> Tolak Pekerjaan Tambahan</button></div></>;
}

function RejectedScreen({ vehicle, onContinue }: { vehicle: QueueItem; onContinue: () => void }) {
  return <><VehicleSummary vehicle={vehicle} /><h2 className="section-heading">Pekerjaan utama <span className="approved-pill">Disetujui</span></h2><div className="item-card"><PriceRow title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price={65000} /><PriceRow title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price={55000} /></div><h2 className="section-heading recommendation-heading">Rekomendasi tambahan</h2><div className="item-card rejected-item"><PriceRow title="Filter udara" meta="Tidak termasuk dalam tagihan" price={60000} rejected /></div><TotalBox label="Total disetujui" value={mainPrice} note="Rp60.000 tidak ditagihkan." /><BottomAction onClick={onContinue}>Lanjutkan Servis</BottomAction></>;
}

function StatusScreen({ vehicle, started, onStart, onFinish }: { vehicle: QueueItem; started: boolean; onStart: () => void; onFinish: () => void }) {
  return <><VehicleSummary vehicle={vehicle} /><h2 className="section-heading">Progres pengerjaan</h2><div className="progress-card"><div className="progress-status"><StatusBadge status={started ? "Dikerjakan" : "Menunggu"} /><b>{started ? "Sedang dikerjakan" : "Siap dikerjakan"}</b></div><div className="progress-line"><span className={started ? "filled" : ""} /></div><div className="progress-labels"><span>Menunggu</span><span>Dikerjakan</span><span>Selesai</span></div><p>{started ? "Mekanik sedang mengerjakan kendaraan." : "Kendaraan belum mulai ditangani."}</p></div><h2 className="section-heading">Pekerjaan yang disetujui <span className="approved-pill">Disetujui</span></h2><div className="item-card"><PriceRow title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price={65000} /><PriceRow title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price={55000} /><PriceRow title="Filter udara" meta="Suku cadang tambahan" price={60000} /></div><BottomAction onClick={started ? onFinish : onStart}>{started ? "Tandai Selesai" : "Mulai Pengerjaan"}</BottomAction></>;
}

function HandoverScreen({ vehicle, rejected, onConfirm, onQueue }: { vehicle: QueueItem; rejected: boolean; onConfirm: () => void; onQueue: () => void }) {
  return <><div className="transaction-label">BUKTI TRANSAKSI SERVIS</div><div className="transaction-id">SV-260818-001 <span>{vehicle.id}</span></div><div className="customer-line"><strong>{vehicle.customer}</strong><span>{vehicle.phone}</span><b>{vehicle.plate}</b><span>{vehicle.type}</span></div><h2 className="section-heading">Pekerjaan disetujui</h2><div className="item-card"><PriceRow title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price={65000} /><PriceRow title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price={55000} />{!rejected && <PriceRow title="Filter udara" meta="Suku cadang tambahan" price={60000} />}</div><TotalBox label="Total pembayaran" value={rejected ? mainPrice : totalPrice} /><div className="handover-note"><strong>Menunggu serah terima</strong><span>Konfirmasi saat kendaraan sudah diterima pelanggan.</span></div><div className="action-stack"><BottomAction onClick={onConfirm}>Konfirmasi Serah Terima</BottomAction><button className="outline-action" onClick={onQueue}>Kembali ke Daftar Antrean</button></div></>;
}

function Field({ label, value, onChange, multiline = false, error }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; error?: string }) {
  return <label className="field"><span>{label} <b>*</b></span>{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={2} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}{error && <em className="field-error">{error}</em>}</label>;
}

function PriceRow({ title, meta, price, rejected = false }: { title: string; meta: string; price: number; rejected?: boolean }) {
  return <div className={`price-row ${rejected ? "is-rejected" : ""}`}><div><strong>{title}</strong><span>{meta}</span></div><b>{currency(price)}</b>{rejected && <em>Ditolak</em>}</div>;
}

function TotalBox({ label, value, note }: { label: string; value: number; note?: string }) {
  return <div className="total-box"><div><strong>{label}</strong>{note && <span>{note}</span>}</div><b>{currency(value)}</b></div>;
}

function StatusBadge({ status }: { status: JobStatus }) {
  return <span className={`status-badge ${status.toLowerCase().replace(" ", "-")}`}>{status}</span>;
}

function BottomAction({ children, onClick, type = "button" }: { children: ReactNode; onClick?: () => void; type?: "button" | "submit" }) {
  return <div className="bottom-action"><button className="primary-action" type={type} onClick={onClick}>{children}</button></div>;
}
