
let currentPayment = null;
let paymentTimer = null;

// ==========================================
// TAMPILKAN METODE PEMBAYARAN
// ==========================================

function showPaymentMethods(customer, type, customerId) {

    const total = customer.amount + customer.penalty;

    currentPayment = {
        customer,
        type,
        customerId,
        total,
        method: ""
    };

    const appView = document.getElementById("appView");

    appView.innerHTML = `
        <div class="page-heading">
            <h2>Metode Pembayaran</h2>
            <p>Pilih metode pembayaran yang ingin digunakan.</p>
        </div>

        <div class="payment-layout">

            <div class="payment-options">
                <h3>Pilih Metode Pembayaran</h3>

                <label class="payment-option">
                    <input type="radio" name="paymentMethod" value="Virtual Account">
                    <div class="payment-option-icon va-icon">
                        <i class="fa-solid fa-building-columns"></i>
                    </div>
                    <div>
                        <strong>Virtual Account</strong>
                        <p>Transfer melalui rekening bank.</p>
                    </div>
                </label>

                <label class="payment-option">
                    <input type="radio" name="paymentMethod" value="QRIS">
                    <div class="payment-option-icon qris-icon">
                        <i class="fa-solid fa-qrcode"></i>
                    </div>
                    <div>
                        <strong>QRIS</strong>
                        <p>Bayar menggunakan aplikasi e-wallet.</p>
                    </div>
                </label>

                <label class="payment-option">
                    <input type="radio" name="paymentMethod" value="Teller/Kasir">
                    <div class="payment-option-icon teller-icon">
                        <i class="fa-solid fa-store"></i>
                    </div>
                    <div>
                        <strong>Teller / Kasir</strong>
                        <p>Bayar melalui lokasi kasir simulasi.</p>
                    </div>
                </label>

                <button id="choosePayment" class="btn-check-bill">
                    Lanjutkan
                    <i class="fa-solid fa-arrow-right"></i>
                </button>
            </div>

            <div class="payment-summary">
                <h3>Ringkasan Pembayaran</h3>

                <div class="summary-line">
                    <span>Layanan</span>
                    <strong>${serviceNames[type]}</strong>
                </div>

                <div class="summary-line">
                    <span>Nama Pelanggan</span>
                    <strong>${customer.name}</strong>
                </div>

                <div class="summary-line">
                    <span>Nomor Pelanggan</span>
                    <strong>${customerId}</strong>
                </div>

                <div class="summary-line">
                    <span>Tagihan Pokok</span>
                    <strong>${formatRupiah(customer.amount)}</strong>
                </div>

                <div class="summary-line">
                    <span>Denda</span>
                    <strong>${formatRupiah(customer.penalty)}</strong>
                </div>

                <div class="summary-total">
                    <span>Total Pembayaran</span>
                    <h2>${formatRupiah(total)}</h2>
                </div>
            </div>

        </div>

        <div id="paymentDetail"></div>
    `;

    document.getElementById("choosePayment")
        .addEventListener("click", renderPaymentDetail);
}

// ==========================================
// DETAIL METODE PEMBAYARAN
// ==========================================

function renderPaymentDetail() {

    const selected = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    if (!selected) {
        alert("Silakan pilih metode pembayaran terlebih dahulu.");
        return;
    }

    currentPayment.method = selected.value;

    const detail = document.getElementById("paymentDetail");

    if (paymentTimer) {
        clearInterval(paymentTimer);
        paymentTimer = null;
    }

    if (selected.value === "Virtual Account") {

        const banks = ["BCA", "BNI", "BRI", "Mandiri"];
        const bank = banks[Math.floor(Math.random() * banks.length)];
        const va = "8808" + Date.now().toString().slice(-12);

        currentPayment.reference = va;
        currentPayment.bank = bank;

        detail.innerHTML = `
            <div class="payment-detail-card">
                <h3>Virtual Account ${bank}</h3>
                <p>Silakan gunakan nomor berikut untuk simulasi transfer.</p>

                <div class="payment-code">
                    <span>Nomor Virtual Account</span>
                    <h2>${va}</h2>

                    <button onclick="copyPaymentCode('${va}')">
                        <i class="fa-regular fa-copy"></i>
                        Salin Nomor
                    </button>
                </div>

                <div class="payment-instruction">
                    <strong>Instruksi Pembayaran</strong>
                    <ol>
                        <li>Buka aplikasi mobile banking ${bank}.</li>
                        <li>Pilih menu Virtual Account.</li>
                        <li>Masukkan nomor VA di atas.</li>
                        <li>Periksa jumlah pembayaran.</li>
                        <li>Konfirmasikan pembayaran simulasi.</li>
                    </ol>
                </div>

                <button class="btn-pay-now" onclick="processPayment()">
                    <i class="fa-solid fa-check"></i>
                    Bayar Sekarang
                </button>
            </div>
        `;

    } else if (selected.value === "QRIS") {

        const qrisCode = "BK" + Date.now();

        currentPayment.reference = qrisCode;

        detail.innerHTML = `
            <div class="payment-detail-card qris-detail">
                <h3>Pembayaran QRIS</h3>
                <p>Scan QR Code berikut menggunakan aplikasi pembayaran.</p>

                <div id="qrisImage" class="qris-image"></div>

                <h2>${formatRupiah(currentPayment.total)}</h2>

                <p>Kode pembayaran: ${qrisCode}</p>

                <div class="countdown">
                    Berlaku selama
                    <strong id="timerText">05:00</strong>
                </div>

                <button class="btn-pay-now" onclick="processPayment()">
                    <i class="fa-solid fa-check"></i>
                    Simulasikan Pembayaran
                </button>
            </div>
        `;

        if (typeof QRCode !== "undefined") {

            new QRCode(document.getElementById("qrisImage"), {
                text: qrisCode + "|" + currentPayment.total,
                width: 180,
                height: 180
            });

        } else {

            document.getElementById("qrisImage").textContent =
                "QR Code tidak dapat dimuat. Periksa koneksi internet.";
        }

        let seconds = 300;

        paymentTimer = setInterval(() => {

            seconds--;

            const timerText = document.getElementById("timerText");

            if (!timerText) {
                clearInterval(paymentTimer);
                paymentTimer = null;
                return;
            }

            const minutes = Math.floor(seconds / 60);
            const remaining = seconds % 60;

            timerText.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(remaining).padStart(2, "0");

            if (seconds <= 0) {

                clearInterval(paymentTimer);
                paymentTimer = null;

                timerText.textContent = "Kedaluwarsa";

                const button = detail.querySelector(".btn-pay-now");

                if (button) button.disabled = true;

                alert("Waktu pembayaran QRIS telah habis.");
            }

        }, 1000);

    } else {

        const code = "TELLER" + Date.now().toString().slice(-8);

        currentPayment.reference = code;

        detail.innerHTML = `
            <div class="payment-detail-card">
                <h3>Pembayaran Teller / Kasir</h3>
                <p>Gunakan kode pembayaran berikut pada kasir simulasi.</p>

                <div class="payment-code">
                    <span>Kode Pembayaran</span>
                    <h2>${code}</h2>

                    <button onclick="copyPaymentCode('${code}')">
                        <i class="fa-regular fa-copy"></i>
                        Salin Kode
                    </button>
                </div>

                <div class="payment-instruction">
                    <strong>Lokasi Kasir Simulasi</strong>
                    <p>BayarKita Payment Center</p>
                    <p>Jl. Raya Serpong, Tangerang Selatan</p>
                    <p>Senin–Sabtu, 08.00–17.00 WIB</p>
                </div>

                <button class="btn-pay-now" onclick="processPayment()">
                    <i class="fa-solid fa-check"></i>
                    Konfirmasi Pembayaran
                </button>
            </div>
        `;
    }

    detail.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// SALIN KODE PEMBAYARAN
// ==========================================

function copyPaymentCode(code) {

    navigator.clipboard.writeText(code)
        .then(() => alert("Kode berhasil disalin!"))
        .catch(() => alert("Gagal menyalin kode."));
}

// ==========================================
// PROSES PEMBAYARAN
// ==========================================

function processPayment() {

    if (!currentPayment) return;

    if (currentPayment.processing) return;

    if (
        currentPayment.method === "QRIS" &&
        document.getElementById("timerText")?.textContent === "Kedaluwarsa"
    ) {
        alert("QRIS sudah kedaluwarsa. Silakan buat pembayaran baru.");
        return;
    }

    if (
        currentPayment.method === "QRIS" &&
        !document.getElementById("timerText")
    ) {
        alert("Kode QRIS tidak ditemukan.");
        return;
    }

    currentPayment.processing = true;

    const button = document.querySelector(".btn-pay-now");

    if (button) {
        button.disabled = true;
        button.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Memproses pembayaran...';
    }

    setTimeout(() => {

        if (paymentTimer) {
            clearInterval(paymentTimer);
            paymentTimer = null;
        }

        // UPDATE STATUS SPP
        if (currentPayment.type === "spp") {

            const student = sppData[currentPayment.customerId];

            if (!student) {
                currentPayment.processing = false;
                alert("Data mahasiswa tidak ditemukan.");
                return;
            }

            student.installments.forEach(item => {

                const selectedIds =
                    currentPayment.selectedInstallments || [];

                const isSelected = selectedIds.some(id =>
                    String(id) === String(item.id)
                );

                if (isSelected && item.status === "Belum Lunas") {
                    item.status = "Lunas";
                }
            });

            // Simpan status SPP ke LocalStorage
            localStorage.setItem(
                "sppData",
                JSON.stringify(sppData)
            );
        }

        // BUAT TRANSAKSI
        const transaction = {
            id: "TRX" + Date.now(),
            date: new Date().toISOString(),

            service: currentPayment.type === "spp"
                ? "Biaya Kuliah (SPP)"
                : serviceNames[currentPayment.type],

            customer: currentPayment.customer.name,
            customerId: currentPayment.customerId,
            amount: currentPayment.total,
            method: currentPayment.method,
            reference: currentPayment.reference,
            status: "Berhasil",

            installments: currentPayment.selectedInstallments || []
        };

        // SIMPAN TRANSAKSI
        saveTransaction(transaction);

        // TAMPILKAN STRUK
        showReceipt(transaction);

    }, 1500);
}

// ==========================================
// BUKTI PEMBAYARAN
// ==========================================

function showReceipt(transaction) {

    const appView = document.getElementById("appView");

    appView.innerHTML = `
        <div class="receipt-card">

            <div class="receipt-success">
                <i class="fa-solid fa-circle-check"></i>
                <h2>Pembayaran Berhasil!</h2>
                <p>Transaksi simulasi berhasil diproses.</p>
            </div>

            <div class="receipt-total">
                <span>Total Pembayaran</span>
                <h1>${formatRupiah(transaction.amount)}</h1>
            </div>

            <div class="receipt-details">

                <div>
                    <span>ID Transaksi</span>
                    <strong>${transaction.id}</strong>
                </div>

                <div>
                    <span>Nama</span>
                    <strong>${transaction.customer}</strong>
                </div>

                <div>
                    <span>Layanan</span>
                    <strong>${transaction.service}</strong>
                </div>

                <div>
                    <span>Nomor Pelanggan / NIM</span>
                    <strong>${transaction.customerId}</strong>
                </div>

                <div>
                    <span>Metode Pembayaran</span>
                    <strong>${transaction.method}</strong>
                </div>

                <div>
                    <span>Referensi</span>
                    <strong>${transaction.reference || "-"}</strong>
                </div>

                <div>
                    <span>Tanggal</span>
                    <strong>${new Date(transaction.date).toLocaleString("id-ID")}</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong class="success-text">Berhasil</strong>
                </div>

            </div>

            <div class="receipt-actions">

                <button onclick="window.print()" class="btn-print">
                    <i class="fa-solid fa-print"></i>
                    Cetak Struk
                </button>

                <button onclick="location.reload()" class="btn-home">
                    Kembali ke Dashboard
                </button>

            </div>

            <p class="receipt-note">
                Ini adalah bukti transaksi simulasi BayarKita,
                bukan bukti pembayaran resmi.
            </p>

        </div>
    `;
}
