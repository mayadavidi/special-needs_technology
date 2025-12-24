// דגל שמסמן האם התחברנו בהצלחה ל-SCORM (LMS)
let isScormConnected = false;

// מאזין שמוודא שכל ה-HTML נטען לפני שמריצים קוד (חשוב כדי ש-getElementById יעבוד)
document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // 1) SCORM init (אתחול תקשורת עם מערכת LMS)
    // =========================
    // אם ה-wrapper לא קיים, לא נוכל לבצע SCORM init / get / set
    if (!window.pipwerks || !pipwerks.SCORM) {
        console.warn('[SCORM] Wrapper not found.');
    } else {
        // ניסיון להתחבר ל-SCORM
        isScormConnected = pipwerks.SCORM.init();

        // אם נכשל – נרשום שגיאה
        if (!isScormConnected) {
            console.error('[SCORM] init() failed.');
        } else {
            // אם הצליח – נביא נתוני לומד (למשל שם)
            fetchLearnerData();
        }
    }

    // =========================
    // 2) Search (חיפוש כרטיסיות)
    // =========================
    // שדה חיפוש + כפתור חיפוש
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");

    // כל הכרטיסיות בדף (אלמנטים עם class="service-card")
    const serviceCards = document.querySelectorAll(".service-card");

    // הודעה שמוצגת כשאין תוצאות
    const noResults = document.getElementById("noResults");

    // פונקציה שמחזירה את כל הכרטיסיות לתצוגה ומסתירה הודעת "אין תוצאות"
    function showAllCards() {
        serviceCards.forEach(card => card.style.display = "");
        noResults.style.display = "none";
    }

    // פונקציה שמבצעת חיפוש: מסתירה כרטיסיות שלא מתאימות לפי data-title
    function performSearch() {
        const searchText = (searchInput?.value || "").trim();

        // אם לא הוקלד כלום
        if (searchText === "") {
            alert("יש להקליד כלי בשורת החיפוש");
            searchInput.focus();
            return;
        }

        // דגל: האם יש לפחות כרטיסיה אחת מתאימה
        let hasVisibleCards = false;

        // עוברים על הכרטיסיות ומחליטים להציג/להסתיר
        serviceCards.forEach(card => {
            // ה-title של הכרטיסייה יושב ב-data-title ב-HTML
            const title = card.getAttribute("data-title") || "";

            // includes = האם הטקסט שהמשתמש כתב קיים בתוך הכותרת
            if (title.includes(searchText)) {
                card.style.display = "";
                hasVisibleCards = true;
            } else {
                card.style.display = "none";
            }
        });

        // אם לא נמצאו תוצאות – מציגים הודעה
        noResults.style.display = hasVisibleCards ? "none" : "block";
    }

    // כפתור החיפוש מפעיל את performSearch
    if (searchButton) searchButton.addEventListener("click", performSearch);

    if (searchInput) {

        // אם המשתמש לוחץ Enter בתוך שדה החיפוש – לבצע חיפוש במקום לשלוח טופס
        searchInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                performSearch();
            }
        });

        // אם המשתמש מוחק את כל הטקסט (חיפוש ריק) – להחזיר את כל הכרטיסיות
        searchInput.addEventListener("input", function () {
            if (searchInput.value.trim() === "") showAllCards();
        });
    }

    // =========================
    // 3) Floating Contact Form (טופס יצירת קשר צף)
    // =========================
    const contactBtn = document.getElementById("floatingContactBtn");     // כפתור צף
    const contactForm = document.getElementById("floatingContactForm");   // החלונית של הטופס
    const closeBtn = document.getElementById("closeContactForm");         // כפתור סגירה
    const navContactLink = document.getElementById("navContactLink");     // קישור "יצירת קשר" בניווט

    // פונקציה שמחליפה מצב: פתוח/סגור (ע"י class "active")
    function toggleContactForm() {
        if (contactForm) contactForm.classList.toggle("active");
    }

    // פונקציה שפותחת את הטופס (מוסיפה class "active")
    function openContactForm() {
        if (contactForm) contactForm.classList.add("active");
    }

    // כפתור צף פותח/סוגר
    if (contactBtn) contactBtn.addEventListener("click", toggleContactForm);

    // כפתור X סוגר (toggle)
    if (closeBtn) closeBtn.addEventListener("click", toggleContactForm);

    // לחיצה על "יצירת קשר" בתפריט – פותחת את החלונית
    if (navContactLink) {
        navContactLink.addEventListener("click", function (e) {
            e.preventDefault();
            openContactForm();
        });
    }

    // =========================
    // 4) Form validation + submit + SCORM interaction
    //    ולידציה לטופס + שליחה + רישום אינטראקציה ל-LMS
    // =========================
    const contactFormElement = document.getElementById("contactForm");
    const contactNameInput = document.getElementById("contactName");
    const contactEmailInput = document.getElementById("contactEmail");
    const contactMessageInput = document.getElementById("contactMessage");
    const submitBtn = document.getElementById("submitBtn"); // כפתור שליחה
    const submitBtnWrapper = document.getElementById("submitBtnWrapper"); // עטיפה לצורך Tooltip

    // בונה הודעה ל-tooltip: אילו שדות חסרים/לא תקינים
    function getTooltipMessage() {
        const missing = [];

        // אם חסר אחד מהאלמנטים – אין הודעה
        if (!contactNameInput || !contactEmailInput || !contactMessageInput) return "";

        // בדיקת שם
        if (contactNameInput.value.trim() === "") missing.push("שם מלא");

        // בדיקת אימייל (קיים + תקין)
        if (contactEmailInput.value.trim() === "") missing.push("אימייל");
        else if (!contactEmailInput.validity.valid) missing.push("אימייל תקין");

        // בדיקת הודעה
        if (contactMessageInput.value.trim() === "") missing.push("הודעה");

        // אם חסר משהו – מחזירים טקסט מסודר
        return missing.length ? `אנא מלא את השדות הבאים: ${missing.join(", ")}` : "";
    }

    // יוצר/מעדכן Tooltip של Bootstrap לפי מצב הכפתור
    function updateTooltip() {
        if (!submitBtnWrapper || !submitBtn) return;

        const msg = getTooltipMessage();

        // אם כבר יש tooltip קודם – להרוס אותו כדי לא ליצור כפולים
        const existing = bootstrap.Tooltip.getInstance(submitBtnWrapper);
        if (existing) existing.dispose();

        // אם הכפתור disabled ויש הודעה – ליצור tooltip חדש
        if (submitBtn.disabled && msg) {
            submitBtnWrapper.setAttribute("data-bs-title", msg);
            submitBtnWrapper.setAttribute("title", msg);

            new bootstrap.Tooltip(submitBtnWrapper, {
                placement: "top",
                trigger: "hover",
                html: false
            });
        } else {
            // אחרת – לנקות כותרת/tooltip
            submitBtnWrapper.removeAttribute("data-bs-title");
            submitBtnWrapper.removeAttribute("title");
        }
    }

    // בודק האם הטופס תקין ומפעיל/מכבה את כפתור השליחה
    function checkFormValidity() {
        if (!contactNameInput || !contactEmailInput || !contactMessageInput || !submitBtn) return;

        const isNameValid = contactNameInput.value.trim() !== "";
        const isEmailValid = contactEmailInput.value.trim() !== "" && contactEmailInput.validity.valid;
        const isMsgValid = contactMessageInput.value.trim() !== "";

        // אם כל השדות תקינים – הכפתור פעיל, אחרת disabled
        submitBtn.disabled = !(isNameValid && isEmailValid && isMsgValid);

        // כל שינוי במצב הכפתור -> עדכון tooltip
        updateTooltip();
    }

    if (contactFormElement) {

        // --- ולידציה לשדה שם: מסנן תווים לא רצויים בזמן אמת ---
        if (contactNameInput) {
            contactNameInput.addEventListener("input", function () {
                // משאיר רק עברית/אנגלית/רווח/גרש/מקף
                const filtered = this.value.replace(/[^א-תa-zA-Z\s'-]/g, "");
                if (this.value !== filtered) this.value = filtered;
                checkFormValidity();
            });
        }

        // --- ולידציה לאימייל: ב-blur מסמן שגיאה אם לא תקין ---
        if (contactEmailInput) {
            contactEmailInput.addEventListener("blur", function () {
                if (contactEmailInput.value.trim() !== "" && !contactEmailInput.validity.valid) {
                    contactEmailInput.classList.add("is-invalid");
                } else {
                    contactEmailInput.classList.remove("is-invalid");
                }
                checkFormValidity();
            });

            // בזמן הקלדה: אם נהיה תקין, מוריד is-invalid
            contactEmailInput.addEventListener("input", function () {
                if (contactEmailInput.classList.contains("is-invalid") && contactEmailInput.validity.valid) {
                    contactEmailInput.classList.remove("is-invalid");
                }
                checkFormValidity();
            });
        }

        // --- הודעה: כל שינוי מפעיל בדיקת תקינות ---
        if (contactMessageInput) {
            contactMessageInput.addEventListener("input", checkFormValidity);
        }

        // בדיקת תקינות ראשונית ברגע טעינת הדף
        checkFormValidity();

        // --- שליחת הטופס ---
        contactFormElement.addEventListener("submit", function (e) {
            e.preventDefault();

            // אם הטופס לא תקין – לעצור ולסמן שגיאות
            if (!contactFormElement.checkValidity()) {
                e.stopPropagation();
                if (contactEmailInput && !contactEmailInput.validity.valid) {
                    contactEmailInput.classList.add("is-invalid");
                    contactFormElement.classList.add("was-validated");
                }
                return;
            }

            // הודעת הצלחה למשתמש
            alert("תודה! פנייתך התקבלה.");

            // יצירת אובייקט "interaction" לשמירה ב-SCORM
            const interaction = {
                id: "contact_form_submission",
                type: "fill-in",
                student_response: `Name: ${contactNameInput.value.trim()}, Email: ${contactEmailInput.value.trim()}, Message: ${contactMessageInput.value.trim()}`,
                result: "correct",
                correct_responses: ["submitted"]
            };

            // שליחת אינטראקציה ל-LMS
            sendInteractionsBatchToLMS([interaction]);

            // סגירת הטופס הצף + ניקוי שדות
            if (contactForm) contactForm.classList.remove("active");
            contactFormElement.reset();
            contactFormElement.classList.remove("was-validated");

            // ניקוי classes של Bootstrap validation
            const inputs = contactFormElement.querySelectorAll("input, textarea");
            inputs.forEach(i => i.classList.remove("is-invalid", "is-valid"));

            // עדכון כפתור/tooltip אחרי reset
            checkFormValidity();
        });
    }

    // אם יש wrapper – לעדכן tooltip מיד בטעינה
    if (submitBtnWrapper) updateTooltip();

    // =========================
    // 5) Hamburger aria sync (נגישות + תפריט במובייל)
    // =========================
    const navbarToggler = document.querySelector(".navbar-toggler");
    const mainNavbar = document.getElementById("mainNavbar");
    const navbarTitleSubtitle = document.querySelector(".navbar-title-subtitle");

    if (navbarToggler && mainNavbar) {

        // מסנכרן aria-expanded לפי מצב התפריט (לנגישות)
        function syncAriaExpanded() {
            const isExpanded = mainNavbar.classList.contains("show");
            navbarToggler.setAttribute("aria-expanded", isExpanded.toString());
        }

        // מסתיר/מציג כותרת משנה כשהתפריט פתוח כדי שלא יעמיס על המסך
        function toggleTitleSubtitle() {
            if (!navbarTitleSubtitle) return;
            navbarTitleSubtitle.style.display = mainNavbar.classList.contains("show") ? "none" : "";
        }

        // מאזינים לאירועי Bootstrap של collapse כדי לעדכן את הנגישות והעיצוב
        ["show.bs.collapse","hide.bs.collapse","shown.bs.collapse","hidden.bs.collapse"].forEach(ev => {
            mainNavbar.addEventListener(ev, function () {
                syncAriaExpanded();
                toggleTitleSubtitle();
            });
        });

        // לאחר לחיצה על ההמבורגר – sync קטן עם setTimeout
        navbarToggler.addEventListener("click", function () {
            setTimeout(syncAriaExpanded, 50);
        });
    }

    // =========================
    // 6) SCORM helper functions (פונקציות עזר ל-SCORM)
    // =========================

    // קורא נתוני לומד (למשל שם) ומציג אותם בדף אם קיים אלמנט מתאים
    function fetchLearnerData() {
        if (!isScormConnected) return;
        const learnerName = pipwerks.SCORM.get("cmi.core.student_name") || "";
        const nameEl = document.getElementById("learner-name");
        if (nameEl && learnerName) nameEl.textContent = learnerName;
    }

    // שולח מערך של אינטראקציות ל-SCORM (לרישום פעילות/הישגים)
    function sendInteractionsBatchToLMS(interactions) {
        // ולידציה בסיסית: חייב להיות מערך ולא ריק
        if (!Array.isArray(interactions) || interactions.length === 0) return;

        // אם אין SCORM מחובר – לא שולחים
        if (!isScormConnected) return;

        const scorm = pipwerks.SCORM;

        // מיקום ההתחלה ברשימת האינטראקציות לפי _count
        let i = parseInt(scorm.get("cmi.interactions._count") || "0", 10);
        if (!Number.isFinite(i)) i = 0;

        // כתיבת שדות interaction לפי התקן SCORM 1.2
        interactions.forEach((it) => {
            const base = `cmi.interactions.${i}`;
            scorm.set(`${base}.id`, it.id);
            scorm.set(`${base}.type`, it.type);
            scorm.set(`${base}.student_response`, it.student_response);
            scorm.set(`${base}.result`, it.result);
            scorm.set(`${base}.correct_responses.0.pattern`, it.correct_responses);
            i += 1;
        });

        // שמירה ל-LMS
        scorm.save();
    }

});

// =========================
// 7) beforeunload (כשיוצאים מהדף)
// =========================
// לפני סגירת טאב/רענון/יציאה – לשמור נתונים ולסגור SCORM בצורה תקינה
window.addEventListener("beforeunload", saveAndCloseSession);

// שמירה וסיום session מול ה-LMS
function saveAndCloseSession() {
    if (isScormConnected && window.pipwerks && pipwerks.SCORM) {
        pipwerks.SCORM.save();
        pipwerks.SCORM.quit();
    }
}
