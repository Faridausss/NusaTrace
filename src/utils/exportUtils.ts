import { jsPDF } from 'jspdf';
import { CoffeeLot, FarmPlot } from '../types';

export function buildGeoJsonForLots(lots: CoffeeLot[]) {
  return {
    type: 'FeatureCollection',
    name: 'NusaTrace_EUDR_Geolocation_Kopi_Rakyat',
    crs: {
      type: 'name',
      properties: {
        name: 'urn:ogc:def:crs:OGC:1.3:CRS84',
      },
    },
    metadata: {
      disclaimer: 'DATA ILUSTRASI — SIMULASI PROTOTYPE NBMCC 1.0',
      standard: 'EUDR 2023/1115 (Lahan <= 4 Ha: 1 Titik GPS >= 6 Desimal)',
      targetSystem: 'EU Information System',
      generatedAt: new Date().toISOString(),
    },
    features: lots.map((lot) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [
          Number(lot.lng.toFixed(6)),
          Number(lot.lat.toFixed(6)),
        ],
      },
      properties: {
        kode_lot: lot.lotCode,
        id_petani: lot.ktpTaniId,
        nama_petani: lot.farmerName,
        gapoktan: lot.gapoktan,
        komoditas: `Kopi ${lot.variety} (${lot.processMethod})`,
        luas_lahan_ha: lot.areaHa,
        bobot_bersih_kg: lot.weightKg,
        kadar_air_sni_persen: lot.moisturePct,
        status_sni_2907_2008: lot.moisturePct <= 12.5 ? 'Lolos SNI (<= 12.5%)' : 'Perlu Jemur Ulang (> 12.5%)',
        status_kawasan_hutan:
          lot.forestStatus === 'apl_clear'
            ? 'Lolos Cek Kawasan Hutan (APL)'
            : 'Perlu Cek Batas GIS / KPH',
        status_uji_tuntas:
          lot.status === 'siap_uji_tuntas'
            ? 'Siap Uji Tuntas'
            : 'Perlu Tindak Lanjut',
        persetujuan_uu_pdp: lot.uupdpConsent ? 'Disetujui (UU No. 27/2022)' : 'Belum',
        akurasi_gps_meter: lot.accuracyMeters,
        hash_integritas_sha256: lot.sha256Hash,
      },
    })),
  };
}

export function downloadGeoJsonFile(lots: CoffeeLot[], filename: string) {
  const geoJson = buildGeoJsonForLots(lots);
  const blob = new Blob([JSON.stringify(geoJson, null, 2)], {
    type: 'application/geo+json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportVerificationPdfReport(lots: CoffeeLot[], farms: FarmPlot[]) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const totalLots = lots.length;
  const readyLots = lots.filter((l) => l.status === 'siap_uji_tuntas');
  const pendingLots = lots.filter((l) => l.status === 'perlu_tindak_lanjut');
  const totalKg = lots.reduce((acc, l) => acc + l.weightKg, 0);
  const avgMoisture =
    lots.length > 0
      ? (lots.reduce((acc, l) => acc + l.moisturePct, 0) / lots.length).toFixed(1)
      : '0.0';
  const aplClearFarms = farms.filter((f) => f.forestStatus === 'apl_clear').length;

  // Top Header Band
  doc.setFillColor(27, 67, 50); // #1B4332
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('NusaTrace — Laporan Mandiri Verifikasi Ketelusuran Kopi', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    'Ringkasan Kesiapan Uji Tuntas Geolocation (EUDR 2023/1115) & Mutu SNI 2907:2008',
    14,
    22
  );
  doc.setFontSize(8);
  doc.setTextColor(253, 230, 138);
  doc.text('DATA ILUSTRASI — SIMULASI PROTOTYPE NBMCC 1.0 (BUKAN DOKUMEN PILOT AKTUAL)', 14, 29);

  // Meta box
  doc.setFillColor(250, 247, 242);
  doc.setDrawColor(220, 213, 200);
  doc.roundedRect(14, 40, 182, 24, 2, 2, 'FD');

  doc.setTextColor(26, 36, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Entitas Pelapor (Simulasi):', 18, 47);
  doc.setFont('helvetica', 'normal');
  doc.text('PT Kopi Nusantara — Kemitraan Gapoktan Sindoro Makmur & Sumbing Lestari', 64, 47);

  doc.setFont('helvetica', 'bold');
  doc.text('Sistem Tujuan Impor:', 18, 53);
  doc.setFont('helvetica', 'normal');
  doc.text('EU Information System (Format Koordinat RFC 7946 GeoJSON, WGS 84)', 64, 53);

  doc.setFont('helvetica', 'bold');
  doc.text('Tanggal Laporan:', 18, 59);
  doc.setFont('helvetica', 'normal');
  doc.text(`${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}  |  Acuan: Batas Non-Deforestasi 31 Des 2020`, 64, 59);

  // KPI Summary Grid (4 boxes)
  const kpis = [
    { label: 'Total Lot Terlacak', value: `${totalLots} Lot`, sub: `${(totalKg / 1000).toFixed(1)} Ton Biji Hijau` },
    { label: 'Siap Uji Tuntas', value: `${readyLots.length} / ${totalLots} Lot`, sub: 'Lolos Cek Kawasan Hutan (APL)' },
    { label: 'Perlu Tindak Lanjut', value: `${pendingLots.length} Lot`, sub: 'Cek Batas GIS / Jemur SNI' },
    { label: 'Rata-rata Kadar Air', value: `${avgMoisture}%`, sub: `Kebun APL: ${aplClearFarms}/${farms.length} Terdata` },
  ];

  kpis.forEach((kpi, idx) => {
    const x = 14 + idx * 46.5;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(218, 212, 200);
    doc.roundedRect(x, 70, 43.5, 23, 2, 2, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(95, 108, 100);
    doc.text(kpi.label, x + 3, 76);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(27, 67, 50);
    doc.text(kpi.value, x + 3, 83);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(111, 78, 55);
    doc.text(kpi.sub, x + 3, 89);
  });

  // Section Title: Daftar Lot
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(27, 67, 50);
  doc.text('Ringkasan Verifikasi Lot Kopi Rakyat', 14, 103);

  // Table Header
  let y = 108;
  doc.setFillColor(27, 67, 50);
  doc.rect(14, y, 182, 7.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('KODE LOT', 16, y + 5);
  doc.text('GAPOKTAN & PETANI', 48, y + 5);
  doc.text('KOORDINAT (6 DESIMAL)', 95, y + 5);
  doc.text('BOBOT', 135, y + 5);
  doc.text('KADAR AIR', 151, y + 5);
  doc.text('STATUS UJI TUNTAS', 170, y + 5);

  y += 7.5;
  lots.slice(0, 15).forEach((lot, index) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
    if (index % 2 === 1) {
      doc.setFillColor(250, 247, 242);
      doc.rect(14, y, 182, 8.5, 'F');
    }
    doc.setDrawColor(232, 226, 215);
    doc.line(14, y + 8.5, 196, y + 8.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(26, 36, 30);
    doc.text(lot.lotCode, 16, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.text(`${lot.farmerName} (${lot.areaHa} Ha)`, 48, y + 5.5);

    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.text(`${lot.lat.toFixed(6)}, ${lot.lng.toFixed(6)}`, 95, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`${lot.weightKg} Kg`, 135, y + 5.5);
    doc.text(`${lot.moisturePct.toFixed(1)}%`, 153, y + 5.5);

    if (lot.status === 'siap_uji_tuntas') {
      doc.setTextColor(21, 128, 61);
      doc.text('Siap Uji Tuntas', 170, y + 5.5);
    } else {
      doc.setTextColor(180, 83, 9);
      doc.text('Perlu Tindak Lanjut', 170, y + 5.5);
    }

    y += 8.5;
  });

  // Footer Declaration Box (Standard Self-Assessment)
  const footerY = Math.min(y + 8, 258);
  doc.setFillColor(232, 243, 236);
  doc.setDrawColor(187, 224, 200);
  doc.roundedRect(14, footerY, 182, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(27, 67, 50);
  doc.text('Catatan Standar Laporan Mandiri & Perlindungan Data Pribadi', 18, footerY + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(40, 58, 48);
  doc.text(
    '1. Dokumen ini merupakan ringkasan verifikasi mandiri berbasis data simulasi prototipe NBMCC 1.0, bukan dokumen resmi otoritas.',
    18,
    footerY + 12
  );
  doc.text(
    '2. Lahan petani rakyat <= 4 Ha menggunakan 1 titik GPS (>= 6 desimal) dengan persetujuan pemilik data sesuai UU No. 27/2022 (UU PDP).',
    18,
    footerY + 17
  );
  doc.text(
    '3. Paket data koordinat siap diimpor ke EU Information System untuk proses penyusunan pernyataan uji tuntas eksportir.',
    18,
    footerY + 22
  );

  doc.save(`Laporan-Mandiri-NusaTrace-${new Date().toISOString().slice(0, 10)}.pdf`);
}
