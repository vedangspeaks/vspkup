/* ============================================================
   VEDANG SPEAKS — Registration Form JS
   FIX: Google Apps Script CORS issue solved by using
   URLSearchParams (form-urlencoded) instead of JSON body.
   JSON body ke saath preflight OPTIONS request jaati hai
   jo Apps Script handle nahi karta → fetch fail hoti thi.
   ============================================================ */

const API_URL =
  "https://script.google.com/macros/s/AKfycbwJOB1ey1bk-8jt6CpsNBMslG1-o50pYjKKJ4z4yN-SCtuJxltmlRYYHJdt4FeUnnXX/exec";

const form      = document.getElementById("registrationForm");
const statusBox = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");

/* ── Form Submit ── */
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  /* Collect values */
  const data = {
    name:       form.name.value.trim(),
    mobile:     form.mobile.value.trim(),
    email:      form.email.value.trim(),
    age:        form.age.value.trim(),
    city:       form.city.value.trim(),
    occupation: form.occupation.value,
    message:    form.message.value.trim(),
  };

  /* ── Validation ── */
  if (!data.name || !data.mobile || !data.email) {
    showError("Please fill all required fields (Name, Mobile, Email).");
    return;
  }

  const mobileRegex = /^[6-9]\d{9}$/;
  if (!mobileRegex.test(data.mobile)) {
    showError("Enter a valid 10-digit Indian mobile number.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    showError("Enter a valid email address.");
    return;
  }

  /* ── UI: loading state ── */
  submitBtn.disabled    = true;
  submitBtn.textContent = "Submitting…";
  statusBox.innerHTML   = "";

  try {
    /*
      KEY FIX ✅
      Google Apps Script CORS problem:
      - JSON body → browser sends OPTIONS preflight → Apps Script rejects → CORS error
      - URLSearchParams → browser treats it as "simple request" → no preflight → WORKS ✅
    */
    const response = await fetch(API_URL, {
      method:  "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:    new URLSearchParams(data).toString(),
    });

    /* Apps Script sometimes returns text, sometimes JSON */
    const text = await response.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch (_) {
      /* If plain text "success" returned */
      result = { success: text.toLowerCase().includes("success") };
    }

    if (result.success) {
      statusBox.innerHTML = `
        <div class="status-success">
          <h3>✅ Registration Submitted Successfully!</h3>
          <p>Thank you for registering for <b>Speak To Impact</b>.</p>
          <p>A confirmation email has been sent to your registered email address.</p>
          <p>Our team will contact you shortly on WhatsApp / call.</p>
          ${result.registrationId
            ? `<p><b>Registration ID: ${result.registrationId}</b></p>`
            : ""}
        </div>`;
      form.reset();
    } else {
      showError("Something went wrong. Please try again or contact us on WhatsApp.");
    }

  } catch (err) {
    console.error("Fetch error:", err);
    showError("Unable to connect. Please check your internet and try again.");
  }

  submitBtn.disabled    = false;
  submitBtn.textContent = "Reserve My Seat";
});

/* ── Helper: show error ── */
function showError(msg) {
  statusBox.innerHTML = `<div class="status-error">❌ ${msg}</div>`;
  submitBtn.disabled    = false;
  submitBtn.textContent = "Reserve My Seat";
}

/* ── Smooth scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});

/* ── Navbar shadow on scroll ── */
window.addEventListener("scroll", function () {
  const nav = document.querySelector(".navbar");
  nav.style.boxShadow = window.scrollY > 50
    ? "0 5px 25px rgba(0,0,0,.5)"
    : "none";
});