export type LocationProvince = {
  id: string;
  label: string;
  cities: Array<{ id: string; label: string }>;
};

export const locationProvinces: LocationProvince[] = [
  {
    id: "dki-jakarta",
    label: "DKI Jakarta",
    cities: [
      { id: "jakarta-pusat", label: "Kota Administrasi Jakarta Pusat" },
      { id: "jakarta-utara", label: "Kota Administrasi Jakarta Utara" },
      { id: "jakarta-barat", label: "Kota Administrasi Jakarta Barat" },
      { id: "jakarta-selatan", label: "Kota Administrasi Jakarta Selatan" },
      { id: "jakarta-timur", label: "Kota Administrasi Jakarta Timur" },
    ],
  },
  {
    id: "jawa-barat",
    label: "Jawa Barat",
    cities: [
      { id: "bandung", label: "Kota Bandung" },
      { id: "bekasi", label: "Kota Bekasi" },
      { id: "bogor", label: "Kota Bogor" },
      { id: "depok", label: "Kota Depok" },
      { id: "kab-bandung", label: "Kabupaten Bandung" },
    ],
  },
  {
    id: "jawa-tengah",
    label: "Jawa Tengah",
    cities: [
      { id: "semarang", label: "Kota Semarang" },
      { id: "surakarta", label: "Kota Surakarta" },
      { id: "kab-semarang", label: "Kabupaten Semarang" },
    ],
  },
  {
    id: "di-yogyakarta",
    label: "Daerah Istimewa Yogyakarta",
    cities: [
      { id: "yogyakarta", label: "Kota Yogyakarta" },
      { id: "sleman", label: "Kabupaten Sleman" },
      { id: "bantul", label: "Kabupaten Bantul" },
    ],
  },
  {
    id: "jawa-timur",
    label: "Jawa Timur",
    cities: [
      { id: "surabaya", label: "Kota Surabaya" },
      { id: "malang", label: "Kota Malang" },
      { id: "kab-malang", label: "Kabupaten Malang" },
    ],
  },
];

export const provinceIds = locationProvinces.map(
  (province) => province.id,
) as [string, ...string[]];
