
// =====================================
// BAYARKITA - LOCAL STORAGE MANAGEMENT
// =====================================

const STORAGE_KEY = "transactions";

// Mengambil seluruh data transaksi
function getTransactions() {
    try {
        const transactions = localStorage.getItem(STORAGE_KEY);
        return transactions ? JSON.parse(transactions) : [];
    } catch (error) {
        console.error("Gagal membaca transaksi:", error);
        return [];
    }
}

// Menyimpan transaksi baru
function saveTransaction(transaction) {
    const transactions = getTransactions();

    transactions.unshift(transaction);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );

    return transaction;
}

// Mengambil transaksi berdasarkan ID
function getTransactionById(id) {
    const transactions = getTransactions();

    return transactions.find(
        transaction => transaction.id === id
    );
}

// Menghapus seluruh transaksi
function clearTransactions() {
    localStorage.removeItem(STORAGE_KEY);
}

// Menghitung total transaksi
function getTotalTransactions() {
    return getTransactions().length;
}

// Menghitung total nominal transaksi
function getTotalTransactionAmount() {
    return getTransactions().reduce(
        (total, transaction) => total + Number(transaction.total || 0),
        0
    );
}
