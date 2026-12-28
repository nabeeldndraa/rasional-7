
import { writeFile, mkdir } from "node:fs/promises";

const BASE =
    "https://raw.githubusercontent.com/prodhokter/dataset-wilayah-indonesia/master/clean";

const [provinceResponse, regencyResponse] = await Promise.all([
    fetch(`${BASE}/provinces.csv`),
    fetch(`${BASE}/regencies.csv`),
]);

if (!provinceResponse.ok || !regencyResponse.ok) {
    throw new Error("Gagal mengambil dataset wilayah Indonesia.");
}

const provinceCsv = await provinceResponse.text();
const regencyCsv = await regencyResponse.text();

const parseCsv = (csv) =>
    csv.trim().split(/\r?\n/).slice(1).map((line) => line.split(","));

const provinces = parseCsv(provinceCsv);
const regencies = parseCsv(regencyCsv);

function slugify(value) {
    return value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

// Pertahankan ID lama agar data provinsi yang sudah tersimpan
// tidak langsung kehilangan kecocokan.
const legacyProvinceIds = {
    "31": "dki-jakarta",
    "32": "jawa-barat",
    "33": "jawa-tengah",
    "34": "di-yogyakarta",
    "35": "jawa-timur",
};

const legacyCityIds = {
    "Kota Administrasi Jakarta Pusat": "jakarta-pusat",
    "Kota Administrasi Jakarta Utara": "jakarta-utara",
    "Kota Administrasi Jakarta Barat": "jakarta-barat",
    "Kota Administrasi Jakarta Selatan": "jakarta-selatan",
    "Kota Administrasi Jakarta Timur": "jakarta-timur",
    "Kota Bandung": "bandung",
    "Kota Bekasi": "bekasi",
    "Kota Bogor": "bogor",
    "Kota Depok": "depok",
    "Kabupaten Bandung": "kab-bandung",
    "Kota Semarang": "semarang",
    "Kota Surakarta": "surakarta",
    "Kabupaten Semarang": "kab-semarang",
    "Kota Yogyakarta": "yogyakarta",
    "Kabupaten Sleman": "sleman",
    "Kabupaten Bantul": "bantul",
    "Kota Surabaya": "surabaya",
    "Kota Malang": "malang",
    "Kabupaten Malang": "kab-malang",
};

const locationProvinces = provinces.map(([code, name]) => ({
    id: legacyProvinceIds[code] ?? slugify(name),
    label: code === "31" ? "DKI Jakarta" : name,
    cities: regencies
        .filter(([, provinceCode]) => provinceCode === code)
        .map(([, , regencyName]) => ({
            id: legacyCityIds[regencyName] ?? slugify(regencyName),
            label: regencyName,
        }))
}));

const output = `export type LocationProvince = {
  id: string;
  label: string;
  cities: Array<{ id: string; label: string }>;
};

export const locationProvinces: LocationProvince[] = ${JSON.stringify(
    locationProvinces,
    null,
    2,
)};

export const provinceIds = locationProvinces.map(
  (province) => province.id,
) as [string, ...string[]];
`;

await mkdir("src/data", { recursive: true });
await writeFile("src/data/locations.ts", output, "utf8");

console.log(
    `Berhasil membuat ${locationProvinces.length} provinsi dan ${locationProvinces.reduce(
        (total, province) => total + province.cities.length,
        0,
    )} kabupaten/kota.`,
);
