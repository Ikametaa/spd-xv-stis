const openModalButtons = document.querySelectorAll("[data-modal]");
const modals = document.querySelectorAll(".modal");
let lastFocusedElement = null;

function openModal(modalId) {
  const targetModal = document.getElementById(modalId);
  if (!targetModal) return;

  lastFocusedElement = document.activeElement;
  closeAllModals(false);

  targetModal.classList.add("is-open");
  targetModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  const closeBtn = targetModal.querySelector(".modal-close");
  if (closeBtn) closeBtn.focus();
}

function closeAllModals(restoreFocus = true) {
  modals.forEach((modal) => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });
  document.body.classList.remove("modal-open");

  if (restoreFocus && lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

openModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.getAttribute("data-modal");
    openModal(targetId);
  });
});

modals.forEach((modal) => {
  modal.querySelectorAll("[data-close]").forEach((trigger) => {
    trigger.addEventListener("click", () => closeAllModals(true));
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllModals(true);
  }
});

// ==========================================
// 2. VALIDASI & KIRIM FORMULIR (DAFTAR.HTML)
// ==========================================
const formPendaftaran = document.getElementById("formPendaftaran");
const formFeedback = document.getElementById("formFeedback");

function setFeedback(type, message) {
  if (!formFeedback) return;
  formFeedback.className = `form-feedback ${type}`;
  formFeedback.textContent = message;
}

if (formPendaftaran && formFeedback) {
  formPendaftaran.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nama = (document.getElementById("nama")?.value || "").trim();
    const noHp = (document.getElementById("noHp")?.value || "").trim();
    const kelas = (document.getElementById("kelas")?.value || "").trim();
    const asalDaerah = (document.getElementById("asalDaerah")?.value || "").trim();
    const motivasi = (document.getElementById("motivasi")?.value || "").trim();
    const deskripsiDiri = (document.getElementById("deskripsiDiri")?.value || "").trim();

    if (!nama || !noHp || !kelas || !asalDaerah || !motivasi || !deskripsiDiri) {
      setFeedback("error", "Mohon lengkapi semua kolom formulir terlebih dahulu.");
      return;
    }

    const payload = {
      nama,
      noHp,
      kelas,
      asalDaerah,
      motivasi,
      deskripsiDiri,
      waktuKirim: new Date().toISOString(),
    };

    try {
      localStorage.setItem("spd_xv_pendaftaran_terakhir", JSON.stringify(payload));
    } catch (_) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }

    const isLocalHost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:";

    if (isLocalHost) {
      setFeedback(
        "success",
        `Simulasi lokal berhasil untuk ${nama} (${kelas}). Setelah di-deploy ke Netlify, data otomatis masuk ke Netlify Forms.`
      );
      formPendaftaran.reset();
      return;
    }

    const submitButton = formPendaftaran.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
      const formData = new FormData(formPendaftaran);
      const body = new URLSearchParams(formData).toString();

      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setFeedback(
        "success",
        `Terima kasih, ${nama}. Pendaftaran Casispen SPD XV kamu sudah terkirim.`
      );
      formPendaftaran.reset();
    } catch (error) {
      setFeedback(
        "error",
        "Pengiriman ke server gagal. Silakan coba lagi atau hubungi spdstis@gmail.com."
      );
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}