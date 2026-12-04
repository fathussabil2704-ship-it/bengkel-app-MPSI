"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Plus, X } from "lucide-react";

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
        {screen === "approval" && <ApprovalScreen vehicle={selected} rejected={rejectedExtra} onReject={() => { setRejectedExtra(true); navigate("rejected"); }} onApprove={approve} />}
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
      <div className="step-bar" style={{display: "flex", gap: "4px", marginTop: "16px"}}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{flex: 1, height: "3px", borderRadius: "2px", background: i === current.activeIdx ? "#F1FF5E" : i < current.activeIdx ? "#3A9AFF" : "#261CC1"}} />
        ))}
      </div>
    </header>
  );
}

function QueueScreen({ queue, onAdd, onSelect }: { queue: QueueItem[]; onAdd: () => void; onSelect: (item: QueueItem) => void }) {
  return (
    <>
      <div className="total-card" style={{background: "#261CC1", marginBottom: "16px"}}>
        <div>
          <span style={{fontSize: "10px", color: "#F1FF5E", fontWeight: "700", display: "block", marginBottom: "4px"}}>ANTREAN HARI INI</span>
          <strong style={{fontSize: "15px"}}>Selasa, 18 Agustus 2026</strong>
        </div>
        <div style={{textAlign: "right"}}>
          <b style={{fontSize: "22px", display: "block"}}>03</b>
          <span style={{fontSize: "11px", color: "#D1D5DB"}}>kendaraan</span>
        </div>
      </div>
      <h2 className="section-heading">Kendaraan terdaftar</h2>
      <div style={{display: "grid", gap: "10px"}}>
        {queue.map((item) => (
          <div key={item.id} className="vehicle-card" onClick={() => onSelect(item)} style={{cursor: "pointer"}}>
            <div style={{width: "100%"}}>
              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px"}}>
                <span style={{background: "#EAF4FF", color: "#1C0770", padding: "2px 6px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>{item.id}</span>
                <span style={{padding: "3px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700", background: item.status === "Menunggu" ? "#F1FF5E" : item.status === "Dikerjakan" ? "#3A9AFF" : "#1C0770", color: item.status === "Menunggu" ? "#191919" : "#FFFFFF"}}>{item.status}</span>
              </div>
              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <strong style={{fontSize: "16px", color: "#1C0770"}}>{item.plate}</strong>
                <ChevronRight size={16} color="#5F6370" />
              </div>
              <p style={{margin: "4px 0 0", fontSize: "12px", color: "#5F6370"}}>{item.type} · {item.customer}</p>
            </div>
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
      <div style={{display: "grid", gap: "12px"}}>
        <Field label="Nama pelanggan" value={form.customer} onChange={(v) => setForm({...form, customer: v})} />
        <Field label="Nomor kontak" value={form.phone} onChange={(v) => setForm({...form, phone: v})} />
        <Field label="Nomor polisi" value={form.plate} onChange={(v) => setForm({...form, plate: v.toUpperCase()})} />
        <Field label="Tipe motor" value={form.type} onChange={(v) => setForm({...form, type: v})} />
        <Field label="Keluhan awal" value={form.issue} multiline onChange={(v) => setForm({...form, issue: v})} />
        <button onClick={onTestError} style={{background: "#EAF4FF", color: "#1C0770", border: 0, padding: "8px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", width: "max-content", cursor: "pointer"}}>Kosongkan nomor polisi</button>
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onSave}>Simpan Pendaftaran</button>
      </div>
    </>
  );
}

function RegisterError({ form, setForm, onFix }: { form: typeof defaultForm; setForm: (f: typeof defaultForm) => void; onFix: () => void }) {
  return (
    <>
      <div style={{background: "#FEE2E2", borderLeft: "4px solid #DC2626", padding: "10px 12px", borderRadius: "0 8px 8px 0", marginBottom: "16px"}}>
        <strong style={{color: "#991B1B", fontSize: "13px", display: "block"}}>Periksa kolom wajib</strong>
        <span style={{color: "#7F1D1D", fontSize: "11px"}}>Lengkapi nomor polisi sebelum membuat estimasi.</span>
      </div>
      <div style={{display: "grid", gap: "12px"}}>
        <Field label="Nama pelanggan" value={form.customer} onChange={(v) => setForm({...form, customer: v})} />
        <Field label="Nomor kontak" value={form.phone} onChange={(v) => setForm({...form, phone: v})} />
        <Field label="Nomor polisi" value={form.plate} error="Nomor polisi wajib diisi." onChange={(v) => setForm({...form, plate: v.toUpperCase()})} />
        <Field label="Tipe motor" value={form.type} onChange={(v) => setForm({...form, type: v})} />
        <Field label="Keluhan awal" value={form.issue} multiline onChange={(v) => setForm({...form, issue: v})} />
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onFix}>Perbaiki Data</button>
      </div>
    </>
  );
}

function VehicleSummary({ vehicle }: { vehicle: QueueItem }) {
  return (
    <div className="vehicle-card">
      <div className="vehicle-info">
        <small>KENDARAAN</small>
        <strong>{vehicle.plate}</strong>
        <span>{vehicle.type} <b style={{fontWeight: 400}}>· {vehicle.customer}</b></span>
      </div>
      <div className="vehicle-meta">
        <span style={{background: "#EAF4FF", color: "#1C0770", padding: "2px 6px", borderRadius: "4px", fontSize: "10px", fontWeight: "700", display: "inline-block", marginBottom: "16px"}}>{vehicle.id}</span>
        <div style={{fontSize: "11px"}}>{vehicle.phone}</div>
      </div>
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
        <Row title="Pemeriksaan getaran & ganti oli" meta="Jasa servis · 1 × Rp65.000" price="Rp65.000" />
        <Row title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang · 1 × Rp55.000" price="Rp55.000" />
        <Row title="Filter udara" meta="Tambahan · 1 × Rp60.000" price="Rp60.000" />
      </div>
      <div className="estimate-box">
        <strong>Estimasi pengerjaan</strong>
        <span>± 60 menit, termasuk rekomendasi tambahan.</span>
      </div>
      <div className="total-card">
        <strong>Perkiraan total</strong>
        <b>Rp180.000</b>
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onContinue}>Lanjutkan Konfirmasi</button>
      </div>
    </>
  );
}

function ApprovalScreen({ vehicle, rejected, onReject, onApprove }: { vehicle: QueueItem; rejected: boolean; onReject: () => void; onApprove: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <div>
        <h2 className="section-heading">Pekerjaan yang diajukan</h2>
        <span style={{background: "#EAF4FF", color: "#1C0770", padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700", display: "inline-block", marginTop: "4px"}}>Menunggu persetujuan</span>
      </div>
      <div className="list-card">
        <Row title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <Row title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
        <Row title="Filter udara" meta="Suku cadang tambahan" price="Rp60.000" />
      </div>
      <div className="total-card">
        <div>
          <strong style={{display: "block"}}>Total estimasi</strong>
          <span style={{fontSize: "11px", color: "#D1D5DB"}}>Pekerjaan utama Rp120.000 · Tambahan Rp60.000</span>
        </div>
        <b>Rp180.000</b>
      </div>
      <p style={{fontSize: "11px", color: "#5F6370", margin: "0"}}>Pelanggan dapat menolak filter udara tanpa membatalkan servis utama.</p>
      <div className="bottom-action" style={{display: "grid", gap: "8px"}}>
        <button className="primary-button" onClick={onApprove}>Setujui Pekerjaan</button>
        <button onClick={onReject} style={{background: "#FFFFFF", color: "#1C0770", border: "1px solid #1C0770", borderRadius: "12px", padding: "14px", fontSize: "14px", fontWeight: "700", width: "100%", cursor: "pointer"}}>Tolak Pekerjaan Tambahan</button>
      </div>
    </>
  );
}

function RejectedScreen({ vehicle, onContinue }: { vehicle: QueueItem; onContinue: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
        <h2 className="section-heading">Pekerjaan utama</h2>
        <span style={{background: "#F1FF5E", color: "#191919", padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>Disetujui</span>
      </div>
      <div className="list-card">
        <Row title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <Row title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
      </div>
      <h2 className="section-heading" style={{marginTop: "8px"}}>Rekomendasi tambahan</h2>
      <div className="list-card" style={{opacity: 0.6}}>
        <Row title="Filter udara" meta="Tidak termasuk dalam tagihan" price="Rp60.000" badge="Ditolak" />
      </div>
      <div className="total-card">
        <div>
          <strong style={{display: "block"}}>Total disetujui</strong>
          <span style={{fontSize: "11px", color: "#D1D5DB"}}>Rp60.000 tidak ditagihkan.</span>
        </div>
        <b>Rp120.000</b>
      </div>
      <div className="bottom-action">
        <button className="primary-button" onClick={onContinue}>Lanjutkan Servis</button>
      </div>
    </>
  );
}

function StatusScreen({ vehicle, started, onStart, onFinish }: { vehicle: QueueItem; started: boolean; onStart: () => void; onFinish: () => void }) {
  return (
    <>
      <VehicleSummary vehicle={vehicle} />
      <h2 className="section-heading">Progres pengerjaan</h2>
      <div className="list-card" style={{padding: "16px"}}>
        <div style={{display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px"}}>
          <span style={{background: started ? "#3A9AFF" : "#F1FF5E", color: started ? "#FFFFFF" : "#191919", padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>{started ? "Dikerjakan" : "Menunggu"}</span>
          <strong style={{fontSize: "13px"}}>{started ? "Sedang dikerjakan" : "Siap dikerjakan"}</strong>
        </div>
        <div style={{background: "#E5E7EB", height: "4px", borderRadius: "2px", marginBottom: "12px"}}>
          <div style={{background: "#3A9AFF", height: "100%", width: started ? "66%" : "33%", borderRadius: "2px"}} />
        </div>
        <div style={{display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#5F6370", marginBottom: "12px"}}>
          <span>Menunggu</span>
          <span>Dikerjakan</span>
          <span>Selesai</span>
        </div>
        <p style={{margin: 0, fontSize: "11px", color: "#5F6370"}}>{started ? "Mekanik sedang mengerjakan kendaraan." : "Kendaraan belum mulai ditangani."}</p>
      </div>
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px"}}>
        <h2 className="section-heading">Pekerjaan yang disetujui</h2>
        <span style={{background: "#F1FF5E", color: "#191919", padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>Disetujui</span>
      </div>
      <div className="list-card">
        <Row title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <Row title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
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
      <div style={{fontSize: "10px", fontWeight: "700", color: "#261CC1"}}>BUKTI TRANSAKSI SERVIS</div>
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px"}}>
        <strong style={{fontSize: "18px", color: "#1C0770"}}>SV-260818-001</strong>
        <span style={{background: "#EAF4FF", color: "#1C0770", padding: "2px 6px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>{vehicle.id}</span>
      </div>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", background: "#F3F4F6", padding: "12px", borderRadius: "8px", fontSize: "11px", color: "#5F6370", marginTop: "8px"}}>
        <div>
          <strong style={{display: "block", color: "#1C0770", fontSize: "12px"}}>{vehicle.customer}</strong>
          <span>{vehicle.phone}</span>
        </div>
        <div style={{textAlign: "right"}}>
          <strong style={{display: "block", color: "#1C0770", fontSize: "12px"}}>{vehicle.plate}</strong>
          <span>{vehicle.type}</span>
        </div>
      </div>
      <h2 className="section-heading" style={{marginTop: "12px"}}>Pekerjaan disetujui</h2>
      <div className="list-card">
        <Row title="Pemeriksaan getaran & ganti oli" meta="Jasa servis" price="Rp65.000" />
        <Row title="Oli mesin 10W-30 (0,8 L)" meta="Suku cadang" price="Rp55.000" />
        {!rejected && <Row title="Filter udara" meta="Suku cadang tambahan" price="Rp60.000" />}
      </div>
      <div className="total-card">
        <strong>Total pembayaran</strong>
        <b>{rejected ? "Rp120.000" : "Rp180.000"}</b>
      </div>
      <div className="estimate-box">
        <strong>Menunggu serah terima</strong>
        <span>Konfirmasi saat kendaraan sudah diterima pelanggan.</span>
      </div>
      <div className="bottom-action" style={{display: "grid", gap: "8px"}}>
        <button className="primary-button" onClick={onConfirm}>Konfirmasi Serah Terima</button>
        <button onClick={onQueue} style={{background: "#FFFFFF", color: "#1C0770", border: "1px solid #1C0770", borderRadius: "12px", padding: "14px", fontSize: "14px", fontWeight: "700", width: "100%", cursor: "pointer"}}>Kembali ke Daftar Antrean</button>
      </div>
    </>
  );
}

function Field({ label, value, onChange, multiline = false, error }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; error?: string }) {
  return (
    <label style={{display: "grid", gap: "4px"}}>
      <span style={{fontSize: "12px", fontWeight: "700", color: "#1C0770"}}>{label} <b style={{color: "#261CC1"}}>*</b></span>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} style={{width: "100%", border: "1px solid #D1D5DB", borderRadius: "8px", padding: "10px", fontSize: "13px", outline: 0}} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} style={{width: "100%", border: "1px solid #D1D5DB", borderRadius: "8px", padding: "10px", fontSize: "13px", outline: 0}} />
      )}
      {error && <span style={{fontSize: "10px", color: "#DC2626"}}>{error}</span>}
    </label>
  );
}

function Row({ title, meta, price, badge }: { title: string; meta: string; price: string; badge?: string }) {
  return (
    <div className="row">
      <div className="row-info">
        <strong>{title}</strong>
        <span>{meta}</span>
      </div>
      <div style={{display: "flex", alignItems: "center", gap: "8px"}}>
        {badge && <span style={{background: "#FEE2E2", color: "#DC2626", padding: "2px 6px", borderRadius: "4px", fontSize: "10px", fontWeight: "700"}}>{badge}</span>}
        <div className="row-price">{price}</div>
      </div>
    </div>
  );
}
