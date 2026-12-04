"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowRight, Bike, Check, CheckCircle2, ChevronDown,
  CircleAlert, ClipboardList, Clock3, FileText, Gauge, Plus, Search, ShieldCheck,
  SlidersHorizontal, Sparkles, Wrench, X,
} from "lucide-react";

type Status = "Menunggu" | "Dikerjakan" | "Selesai";
type QueueItem = {
  id: string;
  plate: string;
  bike: string;
  customer: string;
  phone: string;
  issue: string;
  status: Status;
  estimate: number;
};

const initial: QueueItem[] = [
  { id: "A-024", plate: "B 2841 SJF", bike: "Honda Vario 160", customer: "Raka Pratama", phone: "0812 3456 7890", issue: "Rem depan terasa kurang pakem", status: "Dikerjakan", estimate: 285000 },
  { id: "A-025", plate: "B 3912 UXR", bike: "Yamaha NMAX 155", customer: "Nadia Putri", phone: "0813 7771 2234", issue: "Servis berkala 12.000 km", status: "Menunggu", estimate: 420000 },
  { id: "A-026", plate: "B 1628 KTW", bike: "Honda Beat Street", customer: "Dimas Saputra", phone: "0857 2210 9988", issue: "Suara berisik dari CVT", status: "Selesai", estimate: 195000 },
];

type Page = "queue" | "register" | "estimate" | "approval" | "status" | "handover";
const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
const statusClass: Record<Status, string> = { Menunggu: "waiting", Dikerjakan: "working", Selesai: "done" };

export default function Home() {
  const [page, setPage] = useState<Page>("queue");
  const [queue, setQueue] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial[0].id);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua status");
  const [error, setError] = useState("");
  const [rejectExtra, setRejectExtra] = useState(false);
  const [form, setForm] = useState({ customer: "", phone: "", plate: "", bike: "", issue: "" });
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState("");

  const active = queue.find((item) => item.id === selectedId) ?? queue[0];
  const visible = useMemo(() => queue.filter((item) =>
    `${item.id} ${item.plate} ${item.bike} ${item.customer}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "Semua status" || item.status === filter)
  ), [queue, search, filter]);

  const move = (next: Page) => { setPage(next); setNotice(""); setError(""); };
  const updateStatus = (id: string, status: Status) => setQueue((items) => items.map((item) => item.id === id ? { ...item, status } : item));

  const startNew = () => {
    setForm({ customer: "", phone: "", plate: "", bike: "", issue: "" });
    setError("");
    move("register");
  };

  const saveRegistration = () => {
    const missing = Object.entries(form).find(([, value]) => !value.trim());
    const plateValid = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/i.test(form.plate.trim());
    if (missing || !plateValid) {
      setError(
        !form.plate.trim() ? "Nomor polisi wajib diisi."
        : !plateValid ? "Format nomor polisi tidak valid. Contoh: B 1234 XYZ."
        : `${missing?.[0] === "customer" ? "Nama pelanggan" : missing?.[0] === "phone" ? "Nomor kontak" : missing?.[0] === "bike" ? "Tipe motor" : "Keluhan awal"} wajib diisi.`
      );
      return;
    }
    const id = `A-${String(27 + queue.length - 3).padStart(3, "0")}`;
    setQueue((items) => [{ ...form, id, status: "Menunggu", estimate: 285000 }, ...items]);
    setSelectedId(id);
    setError("");
    move("estimate");
  };

  const acceptEstimate = () => move("approval");
  const approve = (rejected = false) => {
    setRejectExtra(rejected);
    updateStatus(active.id, "Menunggu");
    move(rejected ? "approval" : "status");
    if (rejected) setNotice("Item tambahan ditolak. Total disesuaikan ke item utama.");
  };
  const startWork = () => { updateStatus(active.id, "Dikerjakan"); setProgress(1); move("status"); };
  const finishWork = () => { updateStatus(active.id, "Selesai"); setProgress(2); move("handover"); };
  const confirmHandover = () => { setNotice("Serah terima dikonfirmasi."); move("queue"); };

  const tabs = [
    { key: "queue", label: "Antrean", icon: ClipboardList },
    { key: "register", label: "Pendaftaran", icon: Plus },
    { key: "status", label: "Servis", icon: Activity },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); move("queue"); }}>
          <span className="brand-mark"><Wrench size={19} /></span>
          <span>pitstop<span className="brand-dot">.</span></span>
        </a>
        <div className="nav-label">Workspace</div>
        <button className={`side-link ${page === "queue" ? "selected" : ""}`} onClick={() => move("queue")}>
          <ClipboardList size={18} />
          Antrean servis
          <span className="nav-count">{queue.filter((item) => item.status !== "Selesai").length}</span>
        </button>
        <button className={`side-link ${page === "register" ? "selected" : ""}`} onClick={startNew}>
          <Plus size={18} />
          Pendaftaran baru
        </button>
        <button className={`side-link ${["estimate", "approval", "status", "handover"].includes(page) ? "selected" : ""}`} onClick={() => move("status")}>
          <Gauge size={18} />
          Pantau servis
        </button>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><ShieldCheck size={18} /></span>
            <div>
              <strong>Semua terkendali</strong>
              <p>Data servis hari ini tersimpan di workspace.</p>
            </div>
          </div>
          <div className="profile">
            <div className="avatar">AR</div>
            <div className="profile-info">
              <strong>Andi Rahman</strong>
              <small>Petugas bengkel</small>
            </div>
            <ChevronDown size={16} className="muted-icon" />
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Wrench size={17} /></span>pitstop<span className="brand-dot">.</span>
          </div>
          <div className="breadcrumb">
            Workspace <span>/</span>
            <b>
              {page === "queue" ? "Antrean servis"
                : page === "register" ? "Pendaftaran baru"
                : page === "estimate" ? "Estimasi biaya"
                : page === "approval" ? "Persetujuan pekerjaan"
                : page === "handover" ? "Serah terima"
                : "Pantau servis"}
            </b>
          </div>
          <div className="top-actions">
            <span className="today">
              <span className="live-dot small" />
              Jumat, 4 Desember 2026
            </span>
            <div className="avatar small-avatar">AR</div>
          </div>
        </header>

        <div className="content">
          {page === "queue" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow"><span className="live-dot" /> Operasional hari ini</div>
                  <h1>Antrean servis</h1>
                  <p>Pantau kendaraan masuk dan progres pengerjaan bengkel.</p>
                </div>
                <button className="button primary" onClick={startNew}>
                  <Plus size={17} /> Tambah antrean
                </button>
              </div>

              {notice && (
                <div className="notice">
                  <CheckCircle2 size={17} />{notice}
                  <button onClick={() => setNotice("")}><X size={15} /></button>
                </div>
              )}

              <div className="stats-grid">
                <Stat icon={<ClipboardList size={18} />} label="Total antrean" value={String(queue.length).padStart(2, "0")} note="Hari ini" />
                <Stat icon={<Clock3 size={18} />} label="Menunggu" value={String(queue.filter(x => x.status === "Menunggu").length).padStart(2, "0")} note="Siap ditangani" />
                <Stat icon={<Wrench size={18} />} label="Dikerjakan" value={String(queue.filter(x => x.status === "Dikerjakan").length).padStart(2, "0")} note="Di area servis" />
                <Stat icon={<CheckCircle2 size={18} />} label="Selesai" value={String(queue.filter(x => x.status === "Selesai").length).padStart(2, "0")} note="Siap diserahkan" />
              </div>

              <section className="panel queue-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Daftar kendaraan</h2>
                    <p>Antrean servis aktif dan selesai hari ini</p>
                  </div>
                  <div className="panel-tools">
                    <label className="search-box">
                      <Search size={16} />
                      <input placeholder="Cari motor atau pelanggan" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </label>
                    <label className="filter-box">
                      <SlidersHorizontal size={15} />
                      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option>Semua status</option>
                        <option>Menunggu</option>
                        <option>Dikerjakan</option>
                        <option>Selesai</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ANTREAN</th>
                        <th>KENDARAAN</th>
                        <th>PELANGGAN</th>
                        <th>KELUHAN</th>
                        <th>STATUS</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((item) => (
                        <tr key={item.id} onClick={() => { setSelectedId(item.id); move(item.status === "Selesai" ? "handover" : "status"); }}>
                          <td>
                            <b className="queue-id">{item.id}</b>
                            <small>Hari ini</small>
                          </td>
                          <td>
                            <div className="bike-cell">
                              <span className="bike-icon"><Bike size={19} /></span>
                              <span>
                                <b>{item.plate}</b>
                                <small>{item.bike}</small>
                              </span>
                            </div>
                          </td>
                          <td>
                            <b>{item.customer}</b>
                            <small>{item.phone}</small>
                          </td>
                          <td className="issue-cell">{item.issue}</td>
                          <td><span className={`status ${statusClass[item.status]}`}>{item.status}</span></td>
                          <td><button className="row-arrow" aria-label={`Buka ${item.id}`}><ArrowRight size={17} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {visible.length === 0 && <div className="empty">Tidak ada antrean yang cocok.</div>}
                </div>
                <div className="table-footer">
                  <span>Menampilkan <b>{visible.length}</b> dari <b>{queue.length}</b> kendaraan</span>
                  <span className="fresh"><span className="live-dot" /> Data diperbarui sekarang</span>
                </div>
              </section>

              <div className="bottom-note"><Sparkles size={15} /> Informasi antrean diperbarui saat status servis berubah.</div>
            </>
          )}

          {page === "register" && (
            <>
              <PageHeading eyebrow="ALUR SERVIS · 01 / 04" title="Pendaftaran kendaraan" subtitle="Catat data pelanggan, kendaraan, dan keluhan awal." back={() => move("queue")} />
              <div className="form-layout">
                <section className="panel form-panel">
                  <div className="section-title">
                    <span className="number">01</span>
                    <div><h2>Data pelanggan</h2><p>Informasi untuk menghubungi pemilik kendaraan.</p></div>
                  </div>
                  <div className="form-grid">
                    <Field label="Nama pelanggan" value={form.customer} onChange={v => setForm({...form, customer: v})} placeholder="Contoh: Raka Pratama" />
                    <Field label="Nomor kontak" value={form.phone} onChange={v => setForm({...form, phone: v})} placeholder="08xx xxxx xxxx" />
                  </div>
                  <div className="section-title second-title">
                    <span className="number">02</span>
                    <div><h2>Data kendaraan</h2><p>Pastikan nomor polisi sesuai kendaraan.</p></div>
                  </div>
                  <div className="form-grid">
                    <Field label="Nomor polisi" value={form.plate} onChange={v => setForm({...form, plate: v.toUpperCase()})} placeholder="B 1234 XYZ" />
                    <Field label="Tipe motor" value={form.bike} onChange={v => setForm({...form, bike: v})} placeholder="Contoh: Honda Vario 160" />
                  </div>
                  <div className="section-title second-title">
                    <span className="number">03</span>
                    <div><h2>Keluhan servis</h2><p>Jelaskan masalah yang disampaikan pelanggan.</p></div>
                  </div>
                  <label className="field">
                    <span>Keluhan awal <em>*</em></span>
                    <textarea value={form.issue} onChange={e => setForm({...form, issue: e.target.value})} placeholder="Tuliskan keluhan kendaraan..." rows={4} />
                  </label>
                  {error && <div className="error-message"><CircleAlert size={17} />{error}</div>}
                  <div className="form-actions">
                    <button className="button secondary" onClick={() => move("queue")}>Batal</button>
                    <button className="button primary" onClick={saveRegistration}>Simpan & lanjut <ArrowRight size={17} /></button>
                  </div>
                </section>
                <aside className="side-info">
                  <div className="info-icon"><ShieldCheck size={20} /></div>
                  <h3>Data rapi, servis lancar.</h3>
                  <p>Data kendaraan akan dibawa ke estimasi biaya agar tidak perlu dicatat ulang.</p>
                  <div className="secure-row"><Check size={15} /> Data tervalidasi sebelum disimpan</div>
                  <div className="step-list">
                    <div className="step active"><i>1</i><span><b>Pendaftaran</b><small>Data pelanggan &amp; motor</small></span></div>
                    <div className="step"><i>2</i><span><b>Estimasi</b><small>Rincian biaya &amp; durasi</small></span></div>
                    <div className="step"><i>3</i><span><b>Persetujuan</b><small>Konfirmasi pekerjaan</small></span></div>
                    <div className="step"><i>4</i><span><b>Pengerjaan</b><small>Pantau hingga selesai</small></span></div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {page === "estimate" && (
            <>
              <PageHeading eyebrow="ALUR SERVIS · 02 / 04" title="Estimasi biaya" subtitle="Tinjau rincian jasa dan suku cadang sebelum diajukan." back={() => move("register")} />
              <div className="detail-layout">
                <section className="panel detail-panel">
                  <div className="vehicle-banner">
                    <span className="vehicle-large"><Bike size={24} /></span>
                    <div>
                      <small>ESTIMASI UNTUK</small>
                      <h2>{active.plate}</h2>
                      <p>{active.bike} <span>·</span> {active.customer}</p>
                    </div>
                    <span className="status waiting">Menunggu</span>
                  </div>
                  <div className="detail-head">
                    <div><h2>Rincian pekerjaan</h2><p>Berdasarkan pemeriksaan awal mekanik</p></div>
                    <span className="tag">4 item</span>
                  </div>
                  <div className="estimate-list">
                    <EstimateRow kind="Jasa" name="Servis sistem pengereman" meta="Pemeriksaan &amp; penyetelan" price={125000} time="45 menit" />
                    <EstimateRow kind="Suku cadang" name="Kampas rem depan" meta="Honda Genuine Parts" price={95000} time="—" />
                    <EstimateRow kind="Jasa" name="Pembersihan area CVT" meta="Pemeriksaan standar" price={85000} time="30 menit" />
                    <EstimateRow kind="Suku cadang" name="Grease CVT" meta="Pelumas transmisi" price={45000} time="—" />
                  </div>
                  <div className="estimate-total">
                    <div><span>Total estimasi</span><small>Harga dapat berubah jika ditemukan kondisi tambahan.</small></div>
                    <strong>{money(350000)}</strong>
                  </div>
                  <div className="detail-actions">
                    <button className="button secondary" onClick={() => move("register")}><ArrowLeft size={16} /> Kembali</button>
                    <button className="button primary" onClick={acceptEstimate}>Lanjutkan konfirmasi <ArrowRight size={16} /></button>
                  </div>
                </section>
                <aside className="summary-card">
                  <span className="summary-icon"><Clock3 size={19} /></span>
                  <small>ESTIMASI DURASI</small>
                  <strong>± 1 jam 15 mnt</strong>
                  <p>Perkiraan waktu pengerjaan setelah pekerjaan disetujui.</p>
                  <div className="summary-rule" />
                  <span className="secure-row"><ShieldCheck size={15} /> Rincian transparan untuk pelanggan</span>
                </aside>
              </div>
            </>
          )}

          {page === "approval" && (
            <>
              <PageHeading eyebrow="ALUR SERVIS · 03 / 04" title="Persetujuan pekerjaan" subtitle="Konfirmasi pekerjaan yang akan dilakukan pada kendaraan." back={() => move("estimate")} />
              <div className="detail-layout">
                <section className="panel detail-panel">
                  <div className="vehicle-banner">
                    <span className="vehicle-large"><Bike size={24} /></span>
                    <div>
                      <small>PELANGGAN · {active.customer}</small>
                      <h2>{active.plate}</h2>
                      <p>{active.bike} <span>·</span> {active.phone}</p>
                    </div>
                    <span className="tag">Perlu persetujuan</span>
                  </div>
                  <div className="detail-head">
                    <div><h2>Ringkasan estimasi</h2><p>Item tambahan dapat ditolak pelanggan.</p></div>
                  </div>
                  <div className="estimate-list">
                    <EstimateRow kind="Pekerjaan utama" name="Servis sistem pengereman" meta="Jasa pemeriksaan &amp; penyetelan" price={125000} time="45 menit" />
                    <EstimateRow kind="Pekerjaan utama" name="Kampas rem depan" meta="Suku cadang" price={95000} time="—" />
                    <div className={`estimate-row optional-row ${rejectExtra ? "rejected" : ""}`}>
                      <div className="item-icon"><Wrench size={16} /></div>
                      <div className="item-name">
                        <span className="kind-label">REKOMENDASI TAMBAHAN</span>
                        <b>Pembersihan CVT + grease</b>
                        <small>Jasa dan suku cadang · Estimasi 30 menit</small>
                      </div>
                      <span className="item-time"><Clock3 size={13} />30 menit</span>
                      <strong>{money(130000)}</strong>
                      <button className={`toggle ${rejectExtra ? "on" : ""}`} onClick={() => setRejectExtra(!rejectExtra)} aria-label="Tolak item tambahan">
                        {rejectExtra ? <Check size={14} /> : <X size={14} />}
                      </button>
                    </div>
                  </div>
                  {rejectExtra && <div className="inline-notice"><CircleAlert size={16} /> Item tambahan ditolak. Total hanya mencakup pekerjaan utama.</div>}
                  <div className="estimate-total">
                    <div><span>Total estimasi</span><small>{rejectExtra ? "Item tambahan tidak dihitung." : "Termasuk seluruh rekomendasi pekerjaan."}</small></div>
                    <strong>{money(rejectExtra ? 220000 : 350000)}</strong>
                  </div>
                  <div className="detail-actions">
                    <button className="button secondary" onClick={() => move("estimate")}><ArrowLeft size={16} /> Kembali</button>
                    <button className="button primary" onClick={() => approve(rejectExtra)}>
                      {rejectExtra ? "Setujui pekerjaan utama" : "Setujui pekerjaan"} <ArrowRight size={16} />
                    </button>
                  </div>
                </section>
                <aside className="summary-card">
                  <span className="summary-icon"><FileText size={19} /></span>
                  <small>CATATAN PELANGGAN</small>
                  <strong className="summary-issue">"{active.issue}"</strong>
                  <p>Keluhan awal yang dicatat saat pendaftaran kendaraan.</p>
                  <div className="summary-rule" />
                  <span className="secure-row"><ShieldCheck size={15} /> Persetujuan dicatat di lembar servis</span>
                </aside>
              </div>
            </>
          )}

          {page === "status" && (
            <>
              <PageHeading eyebrow="ALUR SERVIS · 04 / 04" title="Pantau pengerjaan" subtitle="Perbarui progres servis dan siapkan kendaraan untuk diserahkan." back={() => move("queue")} />
              <div className="detail-layout">
                <section className="panel detail-panel">
                  <div className="vehicle-banner">
                    <span className="vehicle-large"><Bike size={24} /></span>
                    <div>
                      <small>SEDANG DISERVIS</small>
                      <h2>{active.plate}</h2>
                      <p>{active.bike} <span>·</span> {active.customer}</p>
                    </div>
                    <span className={`status ${statusClass[active.status]}`}>{active.status}</span>
                  </div>
                  <div className="progress-title">
                    <div><h2>Progres servis</h2><p>Klik langkah berikutnya untuk simulasi progres.</p></div>
                    <span className="tag">{progress + 1} dari 3 tahap</span>
                  </div>
                  <div className="progress-track">
                    {["Menunggu", "Dikerjakan", "Selesai"].map((label, index) => (
                      <button
                        key={label}
                        className={`progress-step ${index <= progress ? "reached" : ""} ${index === progress ? "current" : ""}`}
                        onClick={() => { setProgress(index); if (index === 1) updateStatus(active.id, "Dikerjakan"); if (index === 2) updateStatus(active.id, "Selesai"); }}
                      >
                        <span>{index < progress ? <Check size={16} /> : index + 1}</span>
                        <b>{label}</b>
                      </button>
                    ))}
                  </div>
                  <div className="work-card">
                    <span className="work-icon"><Wrench size={18} /></span>
                    <div>
                      <b>Pekerjaan disetujui</b>
                      <p>{rejectExtra ? "Servis pengereman · Kampas rem depan" : "Servis pengereman · Kampas rem depan · Pembersihan CVT"}</p>
                    </div>
                    <span className="check-round"><Check size={15} /></span>
                  </div>
                  <div className="estimate-total">
                    <div><span>Biaya pekerjaan</span><small>Rincian final tampil pada bukti penyerahan.</small></div>
                    <strong>{money(rejectExtra ? 220000 : 350000)}</strong>
                  </div>
                  <div className="detail-actions">
                    <button className="button secondary" onClick={() => move("queue")}><ArrowLeft size={16} /> Ke antrean</button>
                    <button className="button primary" onClick={finishWork}>Tandai selesai <ArrowRight size={16} /></button>
                  </div>
                </section>
                <aside className="summary-card">
                  <span className="summary-icon"><Activity size={19} /></span>
                  <small>STATUS TERKINI</small>
                  <strong>{active.status}</strong>
                  <p>Status antrean ikut diperbarui saat progres servis berubah.</p>
                  <div className="summary-rule" />
                  <span className="secure-row"><CheckCircle2 size={15} /> Pembaruan status aktif</span>
                </aside>
              </div>
            </>
          )}

          {page === "handover" && (
            <>
              <PageHeading eyebrow="TAHAP AKHIR · SERAH TERIMA" title="Bukti penyerahan" subtitle="Periksa rincian akhir sebelum kendaraan diserahkan ke pelanggan." back={() => move("status")} />
              <div className="detail-layout">
                <section className="panel detail-panel">
                  <div className="handover-success">
                    <span><CheckCircle2 size={24} /></span>
                    <div>
                      <small>SERVIS SELESAI</small>
                      <h2>Kendaraan siap diserahkan</h2>
                      <p>Pekerjaan yang disetujui telah selesai dikerjakan.</p>
                    </div>
                  </div>
                  <div className="vehicle-banner handover-vehicle">
                    <span className="vehicle-large"><Bike size={24} /></span>
                    <div>
                      <small>PELANGGAN · {active.customer}</small>
                      <h2>{active.plate}</h2>
                      <p>{active.bike} <span>·</span> {active.phone}</p>
                    </div>
                    <span className="status done">Selesai</span>
                  </div>
                  <div className="detail-head">
                    <div><h2>Rincian pekerjaan</h2><p>Biaya akhir berdasarkan pekerjaan yang disetujui</p></div>
                    <span className="tag">Bukti servis</span>
                  </div>
                  <div className="estimate-list">
                    <EstimateRow kind="Jasa" name="Servis sistem pengereman" meta="Pemeriksaan &amp; penyetelan" price={125000} time="Selesai" />
                    <EstimateRow kind="Suku cadang" name="Kampas rem depan" meta="Honda Genuine Parts" price={95000} time="Terpasang" />
                    {!rejectExtra && <EstimateRow kind="Pekerjaan tambahan" name="Pembersihan CVT + grease" meta="Disetujui pelanggan" price={130000} time="Selesai" />}
                  </div>
                  <div className="estimate-total">
                    <div><span>Total biaya akhir</span><small>Terima kasih telah mempercayakan servis kepada kami.</small></div>
                    <strong>{money(rejectExtra ? 220000 : 350000)}</strong>
                  </div>
                  <div className="detail-actions">
                    <button className="button secondary" onClick={() => move("queue")}><ArrowLeft size={16} /> Kembali ke antrean</button>
                    <button className="button primary" onClick={confirmHandover}><Check size={17} /> Konfirmasi serah terima</button>
                  </div>
                </section>
                <aside className="summary-card">
                  <span className="summary-icon"><FileText size={19} /></span>
                  <small>LEMBAR SERVIS</small>
                  <strong>{active.id}</strong>
                  <p>Ringkasan kendaraan dan rincian biaya tersimpan pada simulasi ini.</p>
                  <div className="summary-rule" />
                  <span className="secure-row"><ShieldCheck size={15} /> Konfirmasi menutup proses serah terima</span>
                </aside>
              </div>
            </>
          )}
        </div>

        <nav className="mobile-nav">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} className={page === key ? "active" : ""} onClick={() => key === "register" ? startNew() : move(key as Page)}>
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}

function Stat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-note">{note}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, back }: { eyebrow: string; title: string; subtitle: string; back: () => void }) {
  return (
    <div className="page-heading detail-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <button className="button secondary back-button" onClick={back}><ArrowLeft size={16} /> Kembali</button>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="field">
      <span>{label} <em>*</em></span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function EstimateRow({ kind, name, meta, price, time }: { kind: string; name: string; meta: string; price: number; time: string }) {
  return (
    <div className="estimate-row">
      <div className="item-icon"><Wrench size={16} /></div>
      <div className="item-name">
        <span className="kind-label">{kind}</span>
        <b>{name}</b>
        <small>{meta}</small>
      </div>
      <span className="item-time"><Clock3 size={13} />{time}</span>
      <strong>{money(price)}</strong>
    </div>
  );
}