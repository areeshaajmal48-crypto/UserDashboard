// Helpers for the three pages
const $ = id => document.getElementById(id);
const value = id => $(id).value.trim();
function showMessage(text, error = false) {
    const target = $("message") || $("loading");
    if (target) { target.textContent = text; target.style.color = error ? "#b91c1c" : "#168044"; }
}
function bindForm(formId, action) {
    const form = $(formId);
    if (!form) return;
    form.addEventListener("submit", async e => {
        e.preventDefault();
        const button = form.querySelector("button");
        button.disabled = true;
        try {
            if (!db) throw new Error("Supabase could not load. Check your internet connection.");
            await action();
        } catch (error) { showMessage(error.message, true); }
        finally { button.disabled = false; }
    });
}

// Register a user in Supabase Authentication
bindForm("signupForm", async () => {
    if (!value("fullName")) throw new Error("Please enter your name.");
    const {data, error} = await db.auth.signUp({
        email: value("email"), password: $("password").value,
        options: {data: {full_name: value("fullName")}}
    });
    if (error) throw error;
    if (data.session) location.href = "dashboard.html";
    else showMessage("Check your inbox to confirm your email, then return here and log in.");
});

// Log in using email and password
bindForm("loginForm", async () => {
    const {error} = await db.auth.signInWithPassword({email: value("email"), password: $("password").value});
    if (error) throw error;
    location.href = "dashboard.html";
});

let currentUser;
function calculateCompletion() {
    const fields = ["profileName","profileEmail","phone","city","bio"];
    const percentage = fields.filter(id => value(id)).length * 20;
    $("completion").textContent = percentage + "%";
    $("progress").value = percentage;
}

// Check session and retrieve the profile from PostgreSQL
async function loadDashboard() {
    try {
        if (!db) throw new Error("Supabase could not load. Check your internet connection.");
        const {data, error} = await db.auth.getUser();
        if (error || !data.user) { location.replace("index.html"); return; }
        currentUser = data.user;
        const {data: profile, error: profileError} = await db.from("profiles").select("*").eq("id", currentUser.id).maybeSingle();
        if (profileError) throw profileError;
        const name = profile?.full_name || currentUser.user_metadata?.full_name || "";
        $("userName").textContent = name || "User";
        $("userEmail").textContent = currentUser.email;
        $("profileName").value = name;
        $("profileEmail").value = currentUser.email;
        $("phone").value = profile?.phone || "";
        $("city").value = profile?.city || "";
        $("bio").value = profile?.bio || "";
        calculateCompletion();
        $("loading").hidden = true;
        $("dashboard").hidden = false;
        $("profileForm").querySelector("button").disabled = false;
    } catch (error) { showMessage(error.message, true); }
}

// Insert a new profile or update the existing profile
bindForm("profileForm", async () => {
    if (!currentUser) throw new Error("Please log in first.");
    const fullName = value("profileName");
    if (!fullName) throw new Error("Please enter your name.");
    const {error} = await db.from("profiles").upsert({
        id: currentUser.id, full_name: fullName, phone: value("phone"), city: value("city"), bio: value("bio")
    });
    if (error) throw error;
    $("userName").textContent = fullName;
    calculateCompletion();
    showMessage("Profile saved successfully!");
});

if ($("dashboard")) {
    loadDashboard();
    if (db) db.auth.onAuthStateChange(event => {
        if (event === "SIGNED_OUT") location.replace("index.html");
    });
    $("logoutBtn").addEventListener("click", async () => {
        try {
            const {error} = await db.auth.signOut();
            if (error) throw error;
            location.replace("index.html");
        } catch (error) { showMessage(error.message, true); }
    });
} else if (db) {
    // If the verification link returns to the login page, take the signed-in user to the dashboard.
    db.auth.getSession().then(({data}) => {
        if (data.session) location.replace("dashboard.html");
    }).catch(() => {});
}