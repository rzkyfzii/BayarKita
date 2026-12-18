
// ==========================================
// DATA SIMULASI BAYARKITA
// ==========================================

const billData = {
    pln: {
        "123456789012": { name: "Andi Pratama", address: "Tangerang Selatan", period: "Desember 2026", amount: 245000, penalty: 0, dueDate: "25 Desember 2026" },
        "123456789013": { name: "Budi Santoso", address: "Jakarta Selatan", period: "Desember 2026", amount: 350000, penalty: 5000, dueDate: "20 Desember 2026" },
        "123456789014": { name: "Citra Amelia", address: "Depok", period: "Desember 2026", amount: 175000, penalty: 0, dueDate: "28 Desember 2026" },
        "123456789015": { name: "Dimas Saputra", address: "Bekasi", period: "Desember 2026", amount: 420000, penalty: 10000, dueDate: "18 Desember 2026" },
        "123456789016": { name: "Eka Putri", address: "Bogor", period: "Desember 2026", amount: 290000, penalty: 0, dueDate: "27 Desember 2026" }
    },

    pdam: {
        "876543210001": { name: "Fajar Nugraha", address: "Tangerang", period: "Desember 2026", amount: 85000, penalty: 0, dueDate: "24 Desember 2026" },
        "876543210002": { name: "Gita Maharani", address: "Jakarta Barat", period: "Desember 2026", amount: 120000, penalty: 5000, dueDate: "19 Desember 2026" },
        "876543210003": { name: "Hendra Wijaya", address: "Serpong", period: "Desember 2026", amount: 95000, penalty: 0, dueDate: "26 Desember 2026" }
    },

    internet: {
        "998877660001": { name: "Indra Gunawan", address: "Tangerang Selatan", period: "Desember 2026", amount: 325000, penalty: 0, dueDate: "23 Desember 2026" },
        "998877660002": { name: "Joko Firmansyah", address: "Jakarta Timur", period: "Desember 2026", amount: 450000, penalty: 10000, dueDate: "20 Desember 2026" },
        "998877660003": { name: "Kiki Lestari", address: "Bekasi", period: "Desember 2026", amount: 275000, penalty: 0, dueDate: "28 Desember 2026" }
    },

    seminar: {
        "SEM2026001": { name: "Rizky Firmansyah", address: "Seminar Teknologi Digital", period: "18 Desember 2026", amount: 150000, penalty: 0, dueDate: "18 Desember 2026" },
        "SEM2026002": { name: "Andi Pratama", address: "Seminar Nasional Informatika", period: "20 Desember 2026", amount: 200000, penalty: 0, dueDate: "20 Desember 2026" },
        "SEM2026003": { name: "Budi Santoso", address: "Workshop Digital Marketing", period: "22 Desember 2026", amount: 100000, penalty: 0, dueDate: "22 Desember 2026" }
    }
};

// ==========================================
// NAMA LAYANAN
// ==========================================

const serviceNames = {
    pln: "Listrik PLN",
    pdam: "PDAM",
    internet: "Internet",
    seminar: "Seminar/Event",
    spp: "Biaya Kuliah (SPP)",
    topup: "Top-Up Pulsa",
    data: "Paket Data"
};

// ==========================================
// FORMAT RUPIAH
// ==========================================

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);
}

// ==========================================
// DATA PROVIDER TOP-UP
// ==========================================

const topupProviders = {
    telkomsel: {
        name: "Telkomsel",
        prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"]
    },
    indosat: {
        name: "Indosat",
        prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"]
    },
    xl: {
        name: "XL",
        prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"]
    },
    tri: {
        name: "Tri",
        prefixes: ["0895", "0896", "0897", "0898", "0899"]
    },
    smartfren: {
        name: "Smartfren",
        prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"]
    },
    axis: {
        name: "AXIS",
        prefixes: ["0831", "0832", "0833", "0838"]
    }
};

// ==========================================
// PILIHAN NOMINAL PULSA
// ==========================================

const pulsaNominals = [
    { amount: 5000, price: 6500 },
    { amount: 10000, price: 11500 },
    { amount: 15000, price: 16500 },
    { amount: 20000, price: 21500 },
    { amount: 25000, price: 26500 },
    { amount: 50000, price: 51000 },
    { amount: 75000, price: 76000 },
    { amount: 100000, price: 101000 },
    { amount: 150000, price: 151000 },
    { amount: 200000, price: 201000 }
];

// ==========================================
// PILIHAN PAKET DATA
// ==========================================

const dataPackages = {
    telkomsel: [
        { name: "Internet 3 GB", quota: "3 GB", validity: "30 Hari", price: 25000 },
        { name: "Internet 8 GB", quota: "8 GB", validity: "30 Hari", price: 45000 },
        { name: "Internet 15 GB", quota: "15 GB", validity: "30 Hari", price: 65000 }
    ],

    indosat: [
        { name: "Freedom 3 GB", quota: "3 GB", validity: "30 Hari", price: 20000 },
        { name: "Freedom 8 GB", quota: "8 GB", validity: "30 Hari", price: 40000 },
        { name: "Freedom 15 GB", quota: "15 GB", validity: "30 Hari", price: 60000 }
    ],

    xl: [
        { name: "Xtra Combo 3 GB", quota: "3 GB", validity: "30 Hari", price: 22000 },
        { name: "Xtra Combo 8 GB", quota: "8 GB", validity: "30 Hari", price: 42000 },
        { name: "Xtra Combo 15 GB", quota: "15 GB", validity: "30 Hari", price: 62000 }
    ],

    tri: [
        { name: "Happy 3 GB", quota: "3 GB", validity: "30 Hari", price: 18000 },
        { name: "Happy 8 GB", quota: "8 GB", validity: "30 Hari", price: 35000 },
        { name: "Happy 15 GB", quota: "15 GB", validity: "30 Hari", price: 55000 }
    ],

    smartfren: [
        { name: "Data 3 GB", quota: "3 GB", validity: "30 Hari", price: 20000 },
        { name: "Data 8 GB", quota: "8 GB", validity: "30 Hari", price: 38000 },
        { name: "Data 15 GB", quota: "15 GB", validity: "30 Hari", price: 58000 }
    ],

    axis: [
        { name: "Bronet 3 GB", quota: "3 GB", validity: "30 Hari", price: 18000 },
        { name: "Bronet 8 GB", quota: "8 GB", validity: "30 Hari", price: 35000 },
        { name: "Bronet 15 GB", quota: "15 GB", validity: "30 Hari", price: 55000 }
    ]
};

// ==========================================
// DATA MAHASISWA DAN TAGIHAN SPP
// ==========================================

const defaultSPPData = {
    "202400000001": {
        name: "Rizky Firmansyah",
        major: "Teknik Informatika",
        semester: 5,
        installments: [
            { id: 1, name: "Semester 1", amount: 2500000, status: "Lunas" },
            { id: 2, name: "Semester 2", amount: 2500000, status: "Lunas" },
            { id: 3, name: "Semester 3", amount: 2500000, status: "Lunas" },
            { id: 4, name: "Semester 4", amount: 2500000, status: "Belum Lunas" },
            { id: 5, name: "Semester 5", amount: 2500000, status: "Belum Lunas" },
            { id: 6, name: "Semester 6", amount: 2500000, status: "Belum Lunas" }
        ]
    },

    "202400000002": {
        name: "Andi Pratama",
        major: "Sistem Informasi",
        semester: 3,
        installments: [
            { id: 1, name: "Semester 1", amount: 2200000, status: "Lunas" },
            { id: 2, name: "Semester 2", amount: 2200000, status: "Lunas" },
            { id: 3, name: "Semester 3", amount: 2200000, status: "Belum Lunas" },
            { id: 4, name: "Semester 4", amount: 2200000, status: "Belum Lunas" },
            { id: 5, name: "Semester 5", amount: 2200000, status: "Belum Lunas" },
            { id: 6, name: "Semester 6", amount: 2200000, status: "Belum Lunas" }
        ]
    },

    "202400000003": {
        name: "Budi Santoso",
        major: "Manajemen",
        semester: 2,
        installments: [
            { id: 1, name: "Semester 1", amount: 2000000, status: "Lunas" },
            { id: 2, name: "Semester 2", amount: 2000000, status: "Belum Lunas" },
            { id: 3, name: "Semester 3", amount: 2000000, status: "Belum Lunas" },
            { id: 4, name: "Semester 4", amount: 2000000, status: "Belum Lunas" },
            { id: 5, name: "Semester 5", amount: 2000000, status: "Belum Lunas" },
            { id: 6, name: "Semester 6", amount: 2000000, status: "Belum Lunas" }
        ]
    }
};

// ==========================================
// MUAT DATA SPP DARI LOCALSTORAGE
// ==========================================

let sppData = JSON.parse(
    localStorage.getItem("sppData")
) || defaultSPPData;
