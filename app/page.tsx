"use client";

import { useState } from "react";
import { ArrowLeft, ChevronRight, Plus } from "lucide-react";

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
    if (!form.plate.trim()) {
      navigate("register-error");
      return;
    }
    const newVehicle: QueueItem = { id: "A-004", ...form, status: "Menunggu" };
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
    <div className="mobile-app">
      <AppHeader screen={screen} onBack={() => navigate(screen === "register-error" ? "register" : "queue")} />
      <div className="screen-content">
        {screen === "queue" && <QueueScreen queue={queue} onAdd={openRegistration} onSelect={selectVehicle} />}
        {screen === "register" && <RegisterScreen form={form} setForm={setForm} onSave={saveRegistration} onTestError={() => { setForm({ ...form, plate: "" }); navigate("register-error"); }} />}
        {screen === "register-error" && <RegisterError form={form} setForm={setForm} onFix={() => navigate("register")} />}
        {screen === "estimate" && <EstimateScreen vehicle={selected} onContinue={() => navigate("approval")} />}
        {screen === "approval" && <ApprovalScreen vehicle={selected} onReject={() => { setRejectedExtra(true); navigate("rejected"); }} onApprove={approve} />}
        {screen === "rejected" && <RejectedScreen vehicle={selected} onContinue={approve} />}
        {screen === "status" && <StatusScreen vehicle={selected} started={started} onStart={startWork} onFinish={finishWork} />}
        {screen === "handover" && <HandoverScreen vehicle={selected} rejected={rejectedExtra} onConfirm={confirmHandover} onQueue={() => navigate("queue")} />}
      </div>
    </div>
  );
}

function AppHeader({ screen, onBack }: { screen: Screen; onBack: () => void }) {
  const titles: Record<Screen, { title: string; sub: string; step: string; activeIdx: number }> = {
    queue: { title: "Daftar Antrean Servis", sub: "Pilih kendaraan untuk melihat status servis.", step: "01 / 06 · ANTREAN", activeIdx: 0 },
    register: { title: "Pendaftaran & Keluhan", sub: "Catat identitas kendaraan dan keluhan awal.", step: "02 / 06 · PENDAFTARAN", activeIdx: 1 },
    "register-error": { title: "Data Pendaftaran Kurang", sub: "Pendaftaran belum dapat disimpan.", step: "02 / 06 · VALIDASI", activeIdx: 1 },
    estimate: { title: "Estimasi Biaya", sub: "Tinjau jasa dan suku cadang yang diajukan.", step: "03 / 06 · ESTIMASI", activeIdx: 2 },
    approval: { title: "Persetujuan Pelanggan", sub: "Konfirmasi item yang akan dikerjakan.", step: "04 / 06 · PERSETUJUAN", activeIdx: 3 },
    rejected: { title: "Tambahan Servis Ditolak", sub: "Servis utama tetap dilanjutkan.", step: "04 / 06 · PENYESUAIAN", activeIdx: 3 },
    status: { title: "Status Servis", sub: "Pantau dan perbarui progres pengerjaan.", step: "05 / 06 · PENGERJAAN", activeIdx: 4 },
    handover: { title: "Bukti Penyerahan", sub: "Periksa rincian sebelum menyerahkan kendaraan.", step: "06 / 06 · SERAH TERIMA", activeIdx: 5 },
  };

  const current = titles[screen];

  return (
    <header className="app-header">
      <div className="header-row">
        <div className="app-brand"><span className="brand-b">B</span> BENGKEL MOTOR</div>
        {screen !== "queue" ? <button className="back-button" onClick={onBack}><ArrowLeft size={12} /> Kembali</button> : <span style={{fontSize: "11px", background: "#261CC1", padding: "4px 8px", borderRadius: "4px", fontWeight: "600"}}>OPERASIONAL</span>}
      </div>
      <div className="step-label">{current.step}</div>
      <h1>{current.title}</h1>
      <p>{current.sub}</p>
      <div className="step-bar">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i === current.activeIdx ? "active" : i < current.activeIdx ? "done" : ""} />
        ))}
      </div>
    </header>
  );
}

function QueueScreen({ queue, onAdd, onSelect }: { queue: QueueItem[]; onAdd: () => void; onSelect: (item: QueueItem) => void }) {
  return (
    <>
      <div className="today-card">
        <div className="info">
          <small>ANTREAN HARI INI</small>
          <strong>Selasa, 18 Agustus 2026</strong>
        </div>
        <div className="count">
          <b>03</b>
          <span>kendaraan</span>
        </div>
      </div>
      <h2 className="section-heading">Kendaraan terdaftar</h2>
      <div style={{display: "grid", gap: "10px"}}>
        {queue.map((item) => (
          <div key={item.id} className="queue-card" onClick={() => onSelect(item)}>
            <div className="head">
              <span className="id-badge">{item.id}</span>
              <span className={`status-badge badge ${item.status.toLowerCase()}`}>{item.status}</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
              <strong className="plate">{item.plate}</strong>
              <ChevronRight size={16} color="#5F6370" />
            </div>
            <p className="sub">{item.type} · {item.customer}</p>
          </div>
        ))}
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onAdd}><Plus size={14} style={{display: "inline", marginRight: "4px"}} /> Tambah Antrean</button>
      </div>
    </>
  );
}

function RegisterScreen({ form, setForm, onSave, onTestError }: { form: typeof defaultForm; setForm: (f: typeof defaultForm) => void; onSave: () => void; onTestError: () => void }) {
  return (
    <>
      <div style={{fontSize: "11px", fontWeight: "700", color: "#261CC1", marginBottom: "12px"}}>ANTREAN A-001 • <span style={{color: "#5F6370"}}>WAJIB DIISI</span></div>
      <form id="reg-form" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
        <div className="form-field">
          <label>Nama pelanggan <b>*</b></label>
          <input value={form.customer} onChange={(e) => setForm({...form, customer: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Nomor kontak <b>*</b></label>
          <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Nomor polisi <b>*</b></label>
          <input value={form.plate} onChange={(e) => setForm({...form, plate: e.target.value.toUpperCase()})} />
        </div>
        <div className="form-field">
          <label>Tipe motor <b>*</b></label>
          <input value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Keluhan awal <b>*</b></label>
          <textarea value={form.issue} onChange={(e) => setForm({...form, issue: e.target.value})} rows={3} />
        </div>
        <button type="button" className="test-link" onClick={onTestError}>Kosongkan nomor polisi</button>
      </form>
      <div className="bottom-action">
        <button className="primary-button" type="submit" form="reg-form">Simpan Pendaftaran</button>
      </div>
    </>
  );
}

function RegisterError({ form, setForm, onFix }: { form: typeof defaultForm; setForm: (f: typeof defaultForm) => void; onFix: () => void }) {
  return (
    <>
      <div className="error-callout">
        <strong>Periksa kolom wajib</strong>
        <span>Lengkapi nomor polisi sebelum membuat estimasi.</span>
      </div>
      <form>
        <div className="form-field">
          <label>Nama pelanggan <b>*</b></label>
          <input value={form.customer} onChange={(e) => setForm({...form, customer: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Nomor kontak <b>*</b></label>
          <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Nomor polisi <b>*</b></label>
          <input value={form.plate} className="error" onChange={(e) => setForm({...form, plate: e.target.value.toUpperCase()})} />
          <span className="error-msg">Nomor polisi wajib diisi.</span>
        </div>
        <div className="form-field">
          <label>Tipe motor <b>*</b></label>
          <input value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} />
        </div>
        <div className="form-field">
          <label>Keluhan awal <b>*</b></label>
          <textarea value={form.issue} onChange={(e) => setForm({...form, issue: e.target.value})} rows={3} />
        </div>
      </form>
      <div className="bottom-action">
        <button className="primary-button" onClick={onFix}>Perbaiki Data</button>
      </div>
    </>
  );
}

function VehicleSummary({ vehicle }: { vehicle: QueueItem }) {
  return (
    <div className="vehicle-summary">
      <span className="badge">{vehicle.id}</span>
      <span className="label">KENDARAAN</span>
      <strong className="plate">{vehicle.plate}</strong>
      <span className="type">{vehicle.type} · {vehicle.customer}</span>
      <span className="phone">{vehicle.phone}</span>
    </div>
  );
}

function EstimateScreen({ vehicle, onContinue }: { vehicle: QueueItem; onContinue: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <div>
        <h2 className="section-heading">Rincian perkiraan</h2>
        <span className="sub-heading">Barang / harga satuan</span>
      </div>
      <div className="list-card">
        <ListItem title="Pemeriksaan getaran & ganti oli" meta="Jasa servis · 1 × Rp65.000" price="Rp65.000" />
        <ListItem title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang · 1 × Rp55.000" price="Rp55.000" />
        <ListItem title="Filter udara" meta="Tambahan · 1 × Rp60.000" price="Rp60.000" />
      </div>
      <div className="estimate-box">
        <strong>Estimasi pengerjaan</strong>
        <span>± 60 menit, termasuk rekomendasi tambahan.</span>
      </div>
      <div className="total-box">
        <div className="label">Perkiraan total</div>
        <span className="amount">Rp180.000</span>
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onContinue}>Lanjutkan Konfirmasi</button>
      </div>
    </>
  );
}

function ApprovalScreen({ vehicle, onReject, onApprove }: { vehicle: QueueItem; onReject: () => void; onApprove: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <div>
        <h2 className="section-heading">Pekerjaan yang diajukan</h2>
        <span className="badge" style={{background: "#EAF4FF", color: "#1C0770"}}>Menunggu persetujuan</span>
      </div>
      <div className="list-card">
        <ListItem title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <ListItem title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
        <ListItem title="Filter udara" meta="Suku cadang tambahan" price="Rp60.000" />
      </div>
      <div className="total-box">
        <div className="label">Total estimasi<span>Pekerjaan utama Rp120.000 · Tambahan Rp60.000</span></div>
        <span className="amount">Rp180.000</span>
      </div>
      <p className="helper-text">Pelanggan dapat menolak filter udara tanpa membatalkan servis utama.</p>
      <div className="bottom-action" style={{display: "grid", gap: "8px"}}>
        <button className="primary-button" onClick={onApprove}>Setujui Pekerjaan</button>
        <button className="secondary-button" onClick={onReject}>Tolak Pekerjaan Tambahan</button>
      </div>
    </>
  );
}

function RejectedScreen({ vehicle, onContinue }: { vehicle: QueueItem; onContinue: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <div className="section-with-badge">
        <h2 className="section-heading">Pekerjaan utama</h2>
        <span className="badge disetujui">Disetujui</span>
      </div>
      <div className="list-card">
        <ListItem title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <ListItem title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
      </div>
      <h2 className="section-heading" style={{marginTop: "8px"}}>Rekomendasi tambahan</h2>
      <div className="list-card" style={{opacity: 0.6}}>
        <ListItem title="Filter udara" meta="Tidak termasuk dalam tagihan" price="Rp60.000" badge="Ditolak" />
      </div>
      <div className="total-box">
        <div className="label">Total disetujui<span>Rp60.000 tidak ditagihkan.</span></div>
        <span className="amount">Rp120.000</span>
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onContinue}>Lanjutkan Servis</button>
      </div>
    </>
  );
}

function StatusScreen({ vehicle, started, onStart, onFinish }: { vehicle: QueueItem; started: boolean; onStart: () => void; onFinish: () => void }) {
  const progressWidth = started ? "66%" : "33%";
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <h2 className="section-heading">Progres pengerjaan</h2>
      <div className="list-card" style={{padding: "16px"}}>
        <div style={{display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px"}}>
          <span className={`badge ${started ? "dikerjakan" : "menunggu"}`}>{started ? "Dikerjakan" : "Menunggu"}</span>
          <strong style={{fontSize: "13px"}}>{started ? "Sedang dikerjakan" : "Siap dikerjakan"}</strong>
        </div>
        <div className="progress-line">
          <span style={{width: progressWidth}} />
        </div>
        <div className="progress-labels">
          <span>Menunggu</span>
          <span>Dikerjakan</span>
          <span>Selesai</span>
        </div>
        <p style={{margin: 0, fontSize: "11px", color: "#5F6370"}}>{started ? "Mekanik sedang mengerjakan kendaraan." : "Kendaraan belum mulai ditangani."}</p>
      </div>
      <div className="section-with-badge">
        <h2 className="section-heading">Pekerjaan yang disetujui</h2>
        <span className="badge disetujui">Disetujui</span>
      </div>
      <div className="list-card">
        <ListItem title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <ListItem title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={started ? onFinish : onStart}>{started ? "Tandai Selesai" : "Mulai Pengerjaan"}</button>
      </div>
    </>
  );
}

function HandoverScreen({ vehicle, rejected, onConfirm, onQueue }: { vehicle: QueueItem; rejected: boolean; onConfirm: () => void; onQueue: () => void }) {
  return (
    <>
      <div className="transaction-header">BUKTI TRANSAKSI SERVIS</div>
      <div className="transaction-id">
        <strong>SV-260818-001</strong>
        <span className="queue-id">{vehicle.id}</span>
      </div>
      <div className="customer-grid">
        <div>
          <strong>{vehicle.customer}</strong>
          <span>{vehicle.phone}</span>
        </div>
        <div style={{textAlign: "right"}}>
          <strong>{vehicle.plate}</strong>
          <span>{vehicle.type}</span>
        </div>
      </div>
      <h2 className="section-heading" style={{marginTop: "12px"}}>Pekerjaan disetujui</h2>
      <div className="list-card">
        <ListItem title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <ListItem title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
        {!rejected && <ListItem title="Filter udara" meta="Suku cadang tambahan" price="Rp60.000" />}
      </div>
      <div className="total-box">
        <div className="label">Total pembayaran</div>
        <span className="amount">{rejected ? "Rp120.000" : "Rp180.000"}</span>
      </div>
      <div className="estimate-box">
        <strong>Menunggu serah terima</strong>
        <span>Konfirmasi saat kendaraan sudah diterima pelanggan.</span>
      </div>
      <div className="bottom-action" style={{display: "grid", gap: "8px"}}>
        <button className="primary-button" onClick={onConfirm}>Konfirmasi Serah Terima</button>
        <button className="secondary-button" onClick={onQueue}>Kembali ke Daftar Antrean</button>
      </div>
    </>
  );
}

function ListItem({ title, meta, price, badge }: { title: string; meta: string; price: string; badge?: string }) {
  return (
    <div className="list-item">
      <div className="info">
        <strong>{title}</strong>
        <span>{meta}</span>
      </div>
      <div style={{display: "flex", alignItems: "center", gap: "8px"}}>
        {badge && <span className="badge">{badge}</span>}
        <span className="price">{price}</span>
      </div>
    </div>
  );
}