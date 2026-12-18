
document.addEventListener("DOMContentLoaded", () => {

    const mainContent = document.querySelector(".main-content");
    const topbar = document.querySelector(".topbar");
    const sidebarMenus = document.querySelectorAll(".menu-item");

    // ==========================================
    // TANGGAL HARI INI
    // ==========================================

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // ==========================================
    // AREA KONTEN
    // ==========================================

    const appView = document.createElement("div");
    appView.id = "appView";
    appView.style.display = "none";
    mainContent.appendChild(appView);

    const dashboardElements = Array.from(mainContent.children)
        .filter(element => element !== topbar && element !== appView);

    // ==========================================
    // NAVIGASI
    // ==========================================

    function setActiveMenu(index) {
        sidebarMenus.forEach((menu, i) => {
            menu.classList.toggle("active", i === index);
        });
    }

    function showDashboard() {
        appView.style.display = "none";

        dashboardElements.forEach(element => {
            element.style.display = "";
        });

        setActiveMenu(0);
    }

    function showPage(title, content) {
        dashboardElements.forEach(element => {
            element.style.display = "none";
        });

        appView.style.display = "block";

        appView.innerHTML = `
            <div class="page-heading">
                <h2>${title}</h2>
                <p>Kelola kebutuhan pembayaran Anda dengan mudah.</p>
            </div>
            ${content}
        `;
    }

    // ==========================================
    // HALAMAN BAYAR TAGIHAN
    // ==========================================

    function showBillPage() {

        showPage("Bayar Tagihan", `
            <div class="bill-container">

                <div class="bill-intro">
                    <div class="bill-intro-icon">
                        <i class="fa-solid fa-file-invoice-dollar"></i>
                    </div>
                    <div>
                        <h3>Pembayaran Tagihan</h3>
                        <p>Pilih jenis tagihan dan masukkan nomor pelanggan Anda.</p>
                    </div>
                </div>

                <div class="bill-form-card">
                    <h3>Informasi Tagihan</h3>
                    <p class="form-description">
                        Pastikan nomor pelanggan yang dimasukkan sudah benar.
                    </p>

                    <form id="billForm">

                        <label for="billCategory">Jenis Tagihan</label>
                        <select id="billCategory" required>
                            <option value="">Pilih jenis tagihan</option>
                            <option value="pln">Listrik PLN</option>
                            <option value="pdam">PDAM</option>
                            <option value="internet">Internet</option>
                            <option value="seminar">Seminar / Event</option>
                        </select>

                        <label for="customerNumber">Nomor Pelanggan / Referensi</label>
                        <input
                            type="text"
                            id="customerNumber"
                            placeholder="Masukkan nomor pelanggan"
                            autocomplete="off"
                            required
                        >

                        <small id="inputHint">
                            Pilih jenis tagihan terlebih dahulu.
                        </small>

                        <div id="billError" class="bill-error"></div>

                        <button type="submit" class="btn-check-bill">
                            <i class="fa-solid fa-magnifying-glass"></i>
                            Cek Tagihan
                        </button>
                    </form>
                </div>

                <div id="billResult"></div>

                <div class="bill-information">
                    <i class="fa-solid fa-circle-info"></i>
                    <div>
                        <strong>Informasi</strong>
                        <p>BayarKita merupakan aplikasi simulasi. Seluruh data pelanggan dan pembayaran hanya digunakan untuk demonstrasi.</p>
                    </div>
                </div>

            </div>
        `);

        const category = document.getElementById("billCategory");
        const number = document.getElementById("customerNumber");
        const hint = document.getElementById("inputHint");
        const form = document.getElementById("billForm");
        const error = document.getElementById("billError");
        const result = document.getElementById("billResult");

        category.addEventListener("change", () => {

            number.value = "";
            result.innerHTML = "";
            error.textContent = "";

            const hints = {
                pln: "Masukkan 8–12 digit nomor pelanggan PLN.",
                pdam: "Masukkan 8–12 digit nomor pelanggan PDAM.",
                internet: "Masukkan 8–12 digit nomor pelanggan internet.",
                seminar: "Masukkan kode referensi seminar (huruf dan angka)."
            };

            hint.textContent = hints[category.value] ||
                "Pilih jenis tagihan terlebih dahulu.";

            number.placeholder = category.value === "seminar"
                ? "Contoh: SEM2026001"
                : "Masukkan nomor pelanggan";
        });

        form.addEventListener("submit", event => {

            event.preventDefault();

            error.textContent = "";
            result.innerHTML = "";

            const type = category.value;
            const customerId = number.value.trim().toUpperCase();

            if (!type) {
                error.textContent = "Silakan pilih jenis tagihan.";
                return;
            }

            if (type === "seminar") {

                if (!/^[A-Z0-9]{8,20}$/.test(customerId)) {
                    error.textContent =
                        "Kode seminar harus 8–20 karakter huruf atau angka.";
                    return;
                }

            } else if (!/^[0-9]{8,12}$/.test(customerId)) {

                error.textContent =
                    "Nomor pelanggan harus terdiri dari 8–12 digit angka.";
                return;
            }

            const button = form.querySelector("button");

            button.disabled = true;
            button.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa...';

            setTimeout(() => {

                const customer = billData[type]?.[customerId];

                button.disabled = false;
                button.innerHTML =
                    '<i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan';

                if (!customer) {
                    error.textContent =
                        "Data pelanggan tidak ditemukan. Periksa kembali nomor yang dimasukkan.";
                    return;
                }

                const total = customer.amount + customer.penalty;

                result.innerHTML = `
                    <div class="bill-result-card">

                        <div class="result-header">
                            <div>
                                <span class="result-label">DETAIL TAGIHAN</span>
                                <h3>${serviceNames[type]}</h3>
                            </div>
                            <span class="unpaid-badge">Belum Dibayar</span>
                        </div>

                        <div class="result-details">

                            <div>
                                <span>Nama Pelanggan</span>
                                <strong>${customer.name}</strong>
                            </div>

                            <div>
                                <span>Nomor Pelanggan</span>
                                <strong>${customerId}</strong>
                            </div>

                            <div>
                                <span>Alamat / Keterangan</span>
                                <strong>${customer.address}</strong>
                            </div>

                            <div>
                                <span>Periode</span>
                                <strong>${customer.period}</strong>
                            </div>

                            <div>
                                <span>Tagihan Pokok</span>
                                <strong>${formatRupiah(customer.amount)}</strong>
                            </div>

                            <div>
                                <span>Denda</span>
                                <strong>${formatRupiah(customer.penalty)}</strong>
                            </div>

                            <div>
                                <span>Jatuh Tempo</span>
                                <strong>${customer.dueDate}</strong>
                            </div>

                        </div>

                        <div class="result-total">
                            <span>Total Pembayaran</span>
                            <h2>${formatRupiah(total)}</h2>
                        </div>

                        <button class="btn-continue-payment" id="continuePayment">
                            Lanjutkan Pembayaran
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>

                    </div>
                `;

                document.getElementById("continuePayment")
                    .addEventListener("click", () => {
                        showPaymentMethods(customer, type, customerId);
                    });

            }, 1000);
        });
    }

    // ==========================================
    // HALAMAN RIWAYAT TRANSAKSI
    // ==========================================

    function showHistoryPage() {

        showPage("Riwayat Transaksi", `
            <div class="bill-form-card history-container">

                <h3>Daftar Transaksi</h3>
                <p class="form-description">
                    Lihat seluruh riwayat pembayaran Anda.
                </p>

                <div class="history-filters">

                    <input
                        type="text"
                        id="historySearch"
                        placeholder="Cari ID, nama, atau nomor pelanggan..."
                    >

                    <select id="historyFilter">
                        <option value="">Semua Layanan</option>
                        <option value="Listrik PLN">Listrik PLN</option>
                        <option value="PDAM">PDAM</option>
                        <option value="Internet">Internet</option>
                        <option value="Seminar / Event">Seminar / Event</option>
                        <option value="Biaya Kuliah (SPP)">Biaya Kuliah (SPP)</option>
                        <option value="Top-Up Pulsa">Top-Up Pulsa</option>
                        <option value="Paket Data">Paket Data</option>
                    </select>

                </div>

                <div id="historyContent"></div>

            </div>
        `);

        const search = document.getElementById("historySearch");
        const filter = document.getElementById("historyFilter");
        const content = document.getElementById("historyContent");

        function renderHistory() {

            const keyword = search.value.toLowerCase();
            const selectedService = filter.value;

            const transactions = getTransactions();

            const filtered = transactions.filter(transaction => {

                const matchesSearch =
                    String(transaction.id).toLowerCase().includes(keyword) ||
                    String(transaction.customer).toLowerCase().includes(keyword) ||
                    String(transaction.customerId).toLowerCase().includes(keyword);

                const matchesService =
                    !selectedService ||
                    transaction.service === selectedService;

                return matchesSearch && matchesService;
            });

            if (filtered.length === 0) {

                content.innerHTML = `
                    <div class="history-empty">
                        <i class="fa-solid fa-receipt"></i>
                        <h3>Belum Ada Transaksi</h3>
                        <p>Transaksi pembayaran akan muncul di sini.</p>
                    </div>
                `;

                return;
            }

            content.innerHTML = `
                <div class="history-table-wrapper">

                    <table class="history-table">

                        <thead>
                            <tr>
                                <th>ID Transaksi</th>
                                <th>Tanggal</th>
                                <th>Layanan</th>
                                <th>Nama Pelanggan</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>

                        <tbody>

                            ${filtered.map(transaction => `
                                <tr>
                                    <td>${transaction.id}</td>

                                    <td>
                                        ${new Date(transaction.date).toLocaleDateString("id-ID")}
                                    </td>

                                    <td>${transaction.service}</td>

                                    <td>${transaction.customer}</td>

                                    <td>${formatRupiah(transaction.amount)}</td>

                                    <td>
                                        <span class="history-success">
                                            ${transaction.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            class="history-detail-btn"
                                            data-id="${transaction.id}">
                                            Detail
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}

                        </tbody>

                    </table>

                </div>

                <p class="history-count">
                    Total ${filtered.length} transaksi.
                </p>

                <div id="historyDetail"></div>
            `;

            document.querySelectorAll(".history-detail-btn")
                .forEach(button => {

                    button.addEventListener("click", () => {

                        const transaction =
                            getTransactionById(button.dataset.id);

                        const detail =
                            document.getElementById("historyDetail");

                        if (!transaction || !detail) return;

                        detail.innerHTML = `
                            <div class="history-detail-card">

                                <h3>Detail Transaksi</h3>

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
                                        <span>Nomor Pelanggan</span>
                                        <strong>${transaction.customerId}</strong>
                                    </div>

                                    <div>
                                        <span>Total</span>
                                        <strong>${formatRupiah(transaction.amount)}</strong>
                                    </div>

                                    <div>
                                        <span>Metode</span>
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
                                        <strong>${transaction.status}</strong>
                                    </div>

                                </div>

                                <button class="btn-print" id="printHistory">
                                    <i class="fa-solid fa-print"></i>
                                    Cetak Bukti
                                </button>

                            </div>
                        `;

                        document.getElementById("printHistory")
                            .addEventListener("click", () => window.print());

                    });
                });
        }

        search.addEventListener("input", renderHistory);
        filter.addEventListener("change", renderHistory);

        renderHistory();
    }

    // ==========================================
    // HALAMAN BIAYA KULIAH / SPP
    // ==========================================

    function showSPPPage() {

        showPage("Biaya Kuliah", `
            <div class="spp-page">

                <div class="spp-hero">

                    <div class="spp-hero-content">
                        <span class="spp-eyebrow">CAMPUS PAYMENT CENTER</span>

                        <h2>Urus Biaya Kuliah<br>Jadi Lebih Mudah.</h2>

                        <p>
                            Periksa tagihan semester dan selesaikan pembayaran kuliah dalam satu tempat.
                        </p>

                        <div class="spp-hero-note">
                            <i class="fa-solid fa-shield-halved"></i>
                            Pembayaran aman dalam simulasi BayarKita
                        </div>
                    </div>

                    <div class="spp-hero-art">
                        <i class="fa-solid fa-graduation-cap"></i>
                        <span class="spp-art-circle"></span>
                    </div>

                </div>

                <div class="spp-search-card">

                    <div class="spp-search-heading">

                        <div class="spp-search-icon">
                            <i class="fa-solid fa-magnifying-glass"></i>
                        </div>

                        <div>
                            <h3>Cari Tagihan Mahasiswa</h3>
                            <p>Masukkan NIM untuk melihat informasi dan tagihan kuliah.</p>
                        </div>

                    </div>

                    <div class="spp-search-form">

                        <div class="spp-input-wrap">

                            <label for="sppNim">
                                Nomor Induk Mahasiswa (NIM)
                            </label>

                            <div class="spp-input-box">
                                <i class="fa-solid fa-id-card"></i>

                                <input
                                    type="text"
                                    id="sppNim"
                                    maxlength="12"
                                    placeholder="Contoh: 202400000001"
                                >
                            </div>

                        </div>

                        <button type="button" id="sppSearchButton">
                            Cari Tagihan
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>

                    </div>

                    <div id="sppError"></div>

                </div>

                <div id="sppResult"></div>

                <div class="spp-footer-note">
                    <i class="fa-solid fa-circle-info"></i>
                    Seluruh data mahasiswa dan pembayaran pada BayarKita merupakan data simulasi.
                </div>

            </div>
        `);

        document.getElementById("sppSearchButton")
            .addEventListener("click", checkSPP);

        document.getElementById("sppNim")
            .addEventListener("keydown", event => {
                if (event.key === "Enter") checkSPP();
            });
    }

    // ==========================================
    // CARI MAHASISWA
    // ==========================================

    function checkSPP() {

        const nim = document.getElementById("sppNim").value.trim();
        const error = document.getElementById("sppError");
        const result = document.getElementById("sppResult");

        error.innerHTML = "";
        result.innerHTML = "";

        if (!/^\d{12}$/.test(nim)) {

            error.innerHTML = `
                <div class="spp-error">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    NIM harus terdiri dari 12 digit angka.
                </div>
            `;

            return;
        }

        if (typeof sppData === "undefined" || !sppData[nim]) {

            error.innerHTML = `
                <div class="spp-error">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    Data mahasiswa tidak ditemukan.
                </div>
            `;

            return;
        }

        const student = sppData[nim];

        const paid = student.installments.filter(
            item => item.status === "Lunas"
        ).length;

        const unpaid = student.installments.filter(
            item => item.status === "Belum Lunas"
        ).length;

        result.innerHTML = `
            <div class="spp-student-card">

                <div class="spp-student-top">

                    <div>
                        <span class="spp-section-label">STUDENT INFORMATION</span>
                        <h3>Informasi Mahasiswa</h3>
                    </div>

                    <span class="spp-student-badge">
                        <i class="fa-solid fa-circle-check"></i>
                        Data ditemukan
                    </span>

                </div>

                <div class="spp-student-profile">

                    <div class="spp-student-avatar">
                        <i class="fa-solid fa-user-graduate"></i>
                    </div>

                    <div class="spp-student-identity">
                        <h2>${student.name}</h2>
                        <p>Mahasiswa BayarKita</p>
                    </div>

                </div>

                <div class="spp-student-info">

                    <div>
                        <span>Nomor Induk Mahasiswa</span>
                        <strong>${nim}</strong>
                    </div>

                    <div>
                        <span>Program Studi</span>
                        <strong>${student.major}</strong>
                    </div>

                    <div>
                        <span>Semester Saat Ini</span>
                        <strong>Semester ${student.semester}</strong>
                    </div>

                </div>

                <div class="spp-stat-grid">

                    <div class="spp-stat">
                        <span>Total Semester Lunas</span>
                        <strong class="spp-green">${paid}</strong>
                    </div>

                    <div class="spp-stat">
                        <span>Tagihan Belum Lunas</span>
                        <strong class="spp-orange">${unpaid}</strong>
                    </div>

                </div>

                <button class="spp-view-bill" id="sppViewBill">
                    Lihat Tagihan Semester
                    <i class="fa-solid fa-arrow-right"></i>
                </button>

            </div>
        `;

        document.getElementById("sppViewBill")
            .addEventListener("click", () => {
                showSPPInstallments(nim);
            });

        result.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ==========================================
    // DAFTAR TAGIHAN SPP
    // ==========================================

    function showSPPInstallments(nim) {

        const student = sppData[nim];
        const result = document.getElementById("sppResult");

        result.innerHTML = `
            <div class="spp-billing-section">

                <div class="spp-billing-heading">

                    <div>
                        <span class="spp-section-label">TUITION INVOICE</span>
                        <h3>Tagihan Biaya Kuliah</h3>
                        <p>Pilih satu atau beberapa semester yang ingin dibayar.</p>
                    </div>

                    <span class="spp-invoice-icon">
                        <i class="fa-solid fa-file-invoice-dollar"></i>
                    </span>

                </div>

                <div class="spp-billing-layout">

                    <div class="spp-installment-panel">

                        <div class="spp-panel-heading">
                            <h4>Daftar Tagihan</h4>
                            <span>${student.installments.length} Semester</span>
                        </div>

                        <div class="spp-list">

                            ${student.installments.map(item => `
                                <label class="spp-item ${item.status === "Lunas" ? "is-paid" : ""}">

                                    <input
                                        type="checkbox"
                                        class="spp-checkbox"
                                        value="${item.id}"
                                        data-amount="${item.amount}"
                                        ${item.status === "Lunas" ? "disabled" : ""}
                                    >

                                    <span class="spp-check-visual">
                                        <i class="fa-solid fa-check"></i>
                                    </span>

                                    <span class="spp-item-info">
                                        <strong>${item.name}</strong>
                                        <small>Tagihan biaya pendidikan</small>
                                    </span>

                                    <span class="spp-item-price">
                                        <strong>${formatRupiah(item.amount)}</strong>

                                        <small class="${item.status === "Lunas" ? "status-paid" : "status-unpaid"}">
                                            ${item.status}
                                        </small>
                                    </span>

                                </label>
                            `).join("")}

                        </div>

                        <div class="spp-selection-note">
                            <i class="fa-solid fa-circle-info"></i>
                            Semester yang sudah lunas tidak dapat dipilih kembali.
                        </div>

                    </div>

                    <aside class="spp-checkout-panel">

                        <div class="spp-checkout-icon">
                            <i class="fa-solid fa-wallet"></i>
                        </div>

                        <span class="spp-section-label">PAYMENT SUMMARY</span>
                        <h3>Ringkasan Pembayaran</h3>

                        <div class="spp-checkout-student">
                            <span>Mahasiswa</span>
                            <strong>${student.name}</strong>
                        </div>

                        <div class="spp-checkout-student">
                            <span>NIM</span>
                            <strong>${nim}</strong>
                        </div>

                        <div class="spp-checkout-line">
                            <span>Semester dipilih</span>
                            <strong id="sppSelectedCount">0 semester</strong>
                        </div>

                        <div class="spp-checkout-total">
                            <span>Total pembayaran</span>
                            <h2 id="sppTotal">Rp0</h2>
                        </div>

                        <button class="spp-pay-button" id="sppPayButton" disabled>
                            Lanjut Pembayaran
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>

                        <p class="spp-checkout-secure">
                            <i class="fa-solid fa-lock"></i>
                            Transaksi simulasi BayarKita
                        </p>

                    </aside>

                </div>

            </div>
        `;

        document.querySelectorAll(".spp-checkbox")
            .forEach(checkbox => {
                checkbox.addEventListener("change", calculateSPPTotal);
            });

        document.getElementById("sppPayButton")
            .addEventListener("click", () => paySPP(nim));
    }

    // ==========================================
    // HITUNG TOTAL SPP
    // ==========================================

    function calculateSPPTotal() {

        const selected = document.querySelectorAll(
            ".spp-checkbox:checked"
        );

        let total = 0;

        selected.forEach(item => {
            total += Number(item.dataset.amount);
        });

        const totalElement = document.getElementById("sppTotal");
        const countElement = document.getElementById("sppSelectedCount");
        const payButton = document.getElementById("sppPayButton");

        if (!totalElement || !countElement || !payButton) return;

        totalElement.textContent = formatRupiah(total);
        countElement.textContent = selected.length + " semester";
        payButton.disabled = selected.length === 0;
    }

    // ==========================================
    // MULAI PEMBAYARAN SPP
    // ==========================================

    function paySPP(nim) {

        const student = sppData[nim];

        const selected = document.querySelectorAll(
            ".spp-checkbox:checked"
        );

        if (selected.length === 0) {
            alert("Pilih minimal satu tagihan SPP.");
            return;
        }

        const selectedIds = Array.from(selected).map(item =>
            item.value
        );

        const total = Array.from(selected).reduce(
            (sum, item) => sum + Number(item.dataset.amount),
            0
        );

        currentPayment = {
            customer: {
                name: student.name,
                amount: total,
                penalty: 0
            },
            type: "spp",
            customerId: nim,
            total: total,
            method: "",
            selectedInstallments: selectedIds
        };

        showSPPPaymentMethods(student, nim, selectedIds);
    }

    // ==========================================
    // METODE PEMBAYARAN SPP
    // ==========================================

    function showSPPPaymentMethods(student, nim, selectedIds) {

        showPage("Pembayaran Biaya Kuliah", `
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
                            <p>Bayar menggunakan aplikasi pembayaran.</p>
                        </div>
                    </label>

                    <label class="payment-option">
                        <input type="radio" name="paymentMethod" value="Teller/Kasir">

                        <div class="payment-option-icon teller-icon">
                            <i class="fa-solid fa-store"></i>
                        </div>

                        <div>
                            <strong>Teller / Kasir</strong>
                            <p>Bayar melalui kasir simulasi.</p>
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
                        <span>Nama Mahasiswa</span>
                        <strong>${student.name}</strong>
                    </div>

                    <div class="summary-line">
                        <span>NIM</span>
                        <strong>${nim}</strong>
                    </div>

                    <div class="summary-line">
                        <span>Jumlah Semester</span>
                        <strong>${selectedIds.length} semester</strong>
                    </div>

                    <div class="summary-total">
                        <span>Total Pembayaran</span>
                        <h2>${formatRupiah(currentPayment.total)}</h2>
                    </div>

                </div>

            </div>

            <div id="paymentDetail"></div>
        `);

        document.getElementById("choosePayment")
            .addEventListener("click", () => {

                const selected = document.querySelector(
                    'input[name="paymentMethod"]:checked'
                );

                if (!selected) {
                    alert("Silakan pilih metode pembayaran.");
                    return;
                }

                currentPayment.method = selected.value;

                renderPaymentDetail();
            });
    }

   
function showTopupPage() {

    showPage("Top-Up & Paket Data", `
        <div class="topup-page">

            <div class="topup-hero">
                <div class="topup-hero-content">
                    <span class="topup-eyebrow">BAYARKITA DIGITAL SERVICE</span>
                    <h2>Semua Kebutuhan Digital<br>Ada di Satu Tempat.</h2>
                    <p>Isi pulsa dan beli paket internet dengan mudah, cepat, dan praktis.</p>

                    <div class="topup-hero-note">
                        <i class="fa-solid fa-shield-halved"></i>
                        Pembayaran simulasi aman dan praktis
                    </div>
                </div>

                <div class="topup-hero-art">
                    <i class="fa-solid fa-mobile-screen-button"></i>
                    <span class="topup-circle"></span>
                </div>
            </div>

            <div class="topup-content">

                <div class="topup-main">

                    <div class="topup-card">

                        <div class="topup-heading">
                            <div>
                                <span class="topup-label">PILIH LAYANAN</span>
                                <h3>Mau isi apa hari ini?</h3>
                                <p>Pilih jenis transaksi yang kamu butuhkan.</p>
                            </div>
                        </div>

                        <div class="topup-tabs">
                            <button type="button" class="topup-tab active" id="tabPulsa">
                                <i class="fa-solid fa-mobile-screen"></i>
                                <span>
                                    <strong>Pulsa</strong>
                                    <small>Isi ulang pulsa</small>
                                </span>
                            </button>

                            <button type="button" class="topup-tab" id="tabData">
                                <i class="fa-solid fa-wifi"></i>
                                <span>
                                    <strong>Paket Data</strong>
                                    <small>Paket internet</small>
                                </span>
                            </button>
                        </div>

                        <div class="topup-divider"></div>

                        <div class="topup-heading">
                            <div>
                                <span class="topup-label">OPERATOR SELULER</span>
                                <h3>Pilih Provider</h3>
                                <p>Pilih provider sesuai nomor HP tujuan.</p>
                            </div>
                        </div>

                        <div class="topup-providers">
                            ${Object.entries(topupProviders).map(([key, provider]) => `
                                <button type="button"
                                    class="topup-provider"
                                    data-provider="${key}">

                                    <span class="provider-logo provider-${key}">
                                        ${provider.name.substring(0, 2).toUpperCase()}
                                    </span>

                                    <strong>${provider.name}</strong>
                                    <i class="fa-solid fa-circle-check"></i>
                                </button>
                            `).join("")}
                        </div>

                        <input type="hidden" id="topupProvider" value="">

                        <div class="topup-divider"></div>

                        <div class="topup-heading">
                            <div>
                                <span class="topup-label">NOMOR TUJUAN</span>
                                <h3>Masukkan Nomor HP</h3>
                                <p>Pastikan nomor HP yang dimasukkan sudah benar.</p>
                            </div>
                        </div>

                        <div class="topup-phone-box">
                            <div class="topup-phone-prefix">+62</div>
                            <input
                                type="tel"
                                id="topupPhone"
                                placeholder="81234567890"
                                maxlength="13"
                            >
                            <i class="fa-solid fa-mobile-screen"></i>
                        </div>

                        <small class="topup-hint" id="topupHint">
                            Masukkan nomor HP yang aktif.
                        </small>

                        <div class="topup-divider"></div>

                        <div class="topup-heading">
                            <div>
                                <span class="topup-label">PILIH PRODUK</span>
                                <h3 id="topupProductTitle">Pilih Nominal Pulsa</h3>
                                <p id="topupProductDescription">Tentukan nominal pulsa yang ingin dibeli.</p>
                            </div>
                        </div>

                        <div id="topupProductArea" class="topup-products">
                            <div class="topup-placeholder">
                                <i class="fa-solid fa-sim-card"></i>
                                <p>Pilih provider terlebih dahulu.</p>
                            </div>
                        </div>

                        <div id="topupError"></div>

                    </div>

                </div>

                <aside class="topup-summary">

                    <div class="topup-summary-card">

                        <div class="topup-summary-icon">
                            <i class="fa-solid fa-receipt"></i>
                        </div>

                        <span class="topup-label">ORDER SUMMARY</span>
                        <h3>Ringkasan Pesanan</h3>
                        <p class="topup-summary-description">
                            Periksa kembali detail pembelianmu.
                        </p>

                        <div class="topup-summary-details">

                            <div>
                                <span>Layanan</span>
                                <strong id="summaryType">Belum dipilih</strong>
                            </div>

                            <div>
                                <span>Provider</span>
                                <strong id="summaryProvider">-</strong>
                            </div>

                            <div>
                                <span>Nomor HP</span>
                                <strong id="summaryPhone">-</strong>
                            </div>

                            <div>
                                <span>Produk</span>
                                <strong id="summaryProduct">-</strong>
                            </div>

                        </div>

                        <div class="topup-summary-total">
                            <span>Total Pembayaran</span>
                            <h2 id="summaryTotal">Rp0</h2>
                        </div>

                        <button type="button" id="continueTopup" disabled>
                            Lanjutkan Pembayaran
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>

                        <div class="topup-secure">
                            <i class="fa-solid fa-lock"></i>
                            Data transaksi simulasi BayarKita
                        </div>

                    </div>

                    <div class="topup-help-card">
                        <i class="fa-solid fa-circle-info"></i>
                        <div>
                            <strong>Butuh bantuan?</strong>
                            <p>Pastikan provider, nomor HP, dan produk sudah sesuai sebelum melanjutkan.</p>
                        </div>
                    </div>

                </aside>

            </div>

            <div id="topupPreview"></div>

        </div>
    `);

    let transactionType = "topup";
    let selectedProvider = "";
    let selectedProduct = null;

    const providerInput = document.getElementById("topupProvider");
    const phoneInput = document.getElementById("topupPhone");
    const productArea = document.getElementById("topupProductArea");
    const error = document.getElementById("topupError");
    const continueButton = document.getElementById("continueTopup");

    const tabPulsa = document.getElementById("tabPulsa");
    const tabData = document.getElementById("tabData");

    function updateSummary() {

        const provider = selectedProvider
            ? topupProviders[selectedProvider].name
            : "-";

        const phone = phoneInput.value.trim();
        const product = selectedProduct;

        document.getElementById("summaryType").textContent =
            transactionType === "topup" ? "Pulsa" : "Paket Data";

        document.getElementById("summaryProvider").textContent = provider;
        document.getElementById("summaryPhone").textContent = phone || "-";

        document.getElementById("summaryProduct").textContent =
            product ? product.label : "-";

        document.getElementById("summaryTotal").textContent =
            product ? formatRupiah(product.price) : "Rp0";

        const validPhone = /^08\d{8,11}$/.test(phone);

        const validPrefix = selectedProvider &&
            topupProviders[selectedProvider].prefixes.includes(
                phone.substring(0, 4)
            );

        continueButton.disabled = !(
            selectedProvider &&
            validPhone &&
            validPrefix &&
            product
        );
    }

    function renderProducts() {

        selectedProduct = null;
        error.innerHTML = "";

        if (!selectedProvider) {
            productArea.innerHTML = `
                <div class="topup-placeholder">
                    <i class="fa-solid fa-sim-card"></i>
                    <p>Pilih provider terlebih dahulu.</p>
                </div>
            `;
            updateSummary();
            return;
        }

        let products = [];

        if (transactionType === "topup") {

            products = pulsaNominals.map(item => ({
                label: formatRupiah(item.amount),
                price: item.price,
                description: "Pulsa reguler",
                value: item.amount
            }));

        } else {

            products = dataPackages[selectedProvider].map(item => ({
                label: item.name + " " + item.quota,
                price: item.price,
                description: "Masa aktif " + item.validity,
                value: item.name
            }));

        }

        productArea.innerHTML = products.map((item, index) => `
            <button type="button"
                class="topup-product"
                data-index="${index}">

                <span class="topup-product-check">
                    <i class="fa-solid fa-check"></i>
                </span>

                <strong>${item.label}</strong>
                <small>${item.description}</small>
                <b>${formatRupiah(item.price)}</b>

            </button>
        `).join("");

        productArea.querySelectorAll(".topup-product")
            .forEach((button, index) => {

                button.addEventListener("click", () => {

                    productArea.querySelectorAll(".topup-product")
                        .forEach(item => item.classList.remove("selected"));

                    button.classList.add("selected");

                    selectedProduct = products[index];

                    updateSummary();
                });
            });

        updateSummary();
    }

    function setTransactionType(type) {

        transactionType = type;

        tabPulsa.classList.toggle("active", type === "topup");
        tabData.classList.toggle("active", type === "data");

        document.getElementById("topupProductTitle").textContent =
            type === "topup" ? "Pilih Nominal Pulsa" : "Pilih Paket Internet";

        document.getElementById("topupProductDescription").textContent =
            type === "topup"
                ? "Tentukan nominal pulsa yang ingin dibeli."
                : "Pilih paket internet sesuai kebutuhanmu.";

        renderProducts();
    }

    tabPulsa.addEventListener("click", () => {
        setTransactionType("topup");
    });

    tabData.addEventListener("click", () => {
        setTransactionType("data");
    });

    document.querySelectorAll(".topup-provider")
        .forEach(button => {

            button.addEventListener("click", () => {

                document.querySelectorAll(".topup-provider")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");

                selectedProvider = button.dataset.provider;
                providerInput.value = selectedProvider;

                renderProducts();
                updateSummary();
            });
        });

    phoneInput.addEventListener("input", () => {

        phoneInput.value = phoneInput.value
            .replace(/\D/g, "")
            .slice(0, 13);

        const phone = phoneInput.value;

        if (selectedProvider && phone.length >= 4) {

            const validPrefix = topupProviders[selectedProvider]
                .prefixes.includes(phone.substring(0, 4));

            document.getElementById("topupHint").textContent =
                validPrefix
                    ? "Nomor HP sesuai dengan provider."
                    : "Nomor HP tidak sesuai dengan provider yang dipilih.";

        } else {

            document.getElementById("topupHint").textContent =
                "Masukkan nomor HP yang aktif.";
        }

        updateSummary();
    });

    continueButton.addEventListener("click", () => {

        const phone = phoneInput.value.trim();

        if (!selectedProvider) {
            error.innerHTML = '<div class="topup-error">Pilih provider terlebih dahulu.</div>';
            return;
        }

        if (!/^08\d{8,11}$/.test(phone)) {
            error.innerHTML = '<div class="topup-error">Nomor HP harus terdiri dari 10–13 digit dan diawali 08.</div>';
            return;
        }

        if (!topupProviders[selectedProvider].prefixes.includes(phone.substring(0, 4))) {
            error.innerHTML = '<div class="topup-error">Nomor HP tidak sesuai dengan provider.</div>';
            return;
        }

        if (!selectedProduct) {
            error.innerHTML = '<div class="topup-error">Pilih produk terlebih dahulu.</div>';
            return;
        }

        const customer = {
            name: phone,
            amount: selectedProduct.price,
            penalty: 0
        };

        showPaymentMethods(customer, transactionType, phone);
    });

    updateSummary();
}

    // ==========================================
    // NAVIGASI SIDEBAR
    // ==========================================

    sidebarMenus.forEach((menu, index) => {

        menu.addEventListener("click", event => {

            event.preventDefault();

            setActiveMenu(index);

            if (index === 0) {
                showDashboard();
            } else if (index === 1) {
                showBillPage();
            } else if (index === 2) {
                showSPPPage();
            } else if (index === 3) {
                showTopupPage();
            } else if (index === 4) {
                showHistoryPage();
            } else {
                alert("Fitur ini akan dibuat pada tahap selanjutnya.");
            }
        });
    });

});
