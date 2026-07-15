// Supabase bağlantısı
const SUPABASE_URL = "https://bgredztudnalvidreeot.supabase.co";
const SUPABASE_KEY = "sb_publishable_aZXuIfSJFFoNObyUFmeYKg_wtQOaS-8";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Modal oluşturma fonksiyonu
function createAuthModal(mode) {
  const isSignup = mode === 'signup';
  const modal = document.createElement('div');
  modal.classList.add('auth-modal-overlay');
  modal.innerHTML = `
    <div class="auth-modal">
      <button class="auth-close">✕</button>
      <h2>${isSignup ? 'Kayıt Ol' : 'Giriş Yap'}</h2>
      <input type="email" id="auth-email" placeholder="E-posta">
      <input type="password" id="auth-password" placeholder="Şifre">
      <button id="auth-submit">${isSignup ? 'Kayıt Ol' : 'Giriş Yap'}</button>
      <p class="auth-message" id="auth-message"></p>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('.auth-close').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });

  modal.querySelector('#auth-submit').addEventListener('click', async () => {
    const email = modal.querySelector('#auth-email').value;
    const password = modal.querySelector('#auth-password').value;
    const messageEl = modal.querySelector('#auth-message');

    if (!email || !password) {
      messageEl.textContent = "Lütfen tüm alanları doldurun.";
      return;
    }

    messageEl.textContent = "Yükleniyor...";

    if (isSignup) {
      const { error } = await supabaseClient.auth.signUp({ email, password });
      if (error) {
        messageEl.textContent = "Hata: " + error.message;
      } else {
        messageEl.textContent = "Kayıt başarılı! E-postanı kontrol et.";
      }
    } else {
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) {
        messageEl.textContent = "Hata: " + error.message;
      } else {
        messageEl.textContent = "Giriş başarılı!";
        setTimeout(() => modal.remove(), 800);
      }
    }
  });
}

function attachAuthButtonListeners(container) {
  container.querySelectorAll('.signup-btn').forEach(btn => {
    btn.addEventListener('click', () => createAuthModal('signup'));
  });
  container.querySelectorAll('.login-btn').forEach(btn => {
    btn.addEventListener('click', () => createAuthModal('login'));
  });
}

// İlk yüklemede mevcut butonlara olay ekle
attachAuthButtonListeners(document);

const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobileMenu');

// Overlay elementini dinamik oluştur
const overlay = document.createElement('div');
overlay.classList.add('overlay');
document.body.appendChild(overlay);

menuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('active');
  overlay.classList.toggle('active');
  menuBtn.classList.toggle('active');
});

overlay.addEventListener('click', () => {
  mobileMenu.classList.remove('active');
  overlay.classList.remove('active');
  menuBtn.classList.remove('active');
});

// Giriş durumuna göre header'ı güncelle (kilitli - aynı anda iki kere çalışmaz)
let isUpdatingAuthUI = false;

async function updateAuthUI() {
  if (isUpdatingAuthUI) return;
  isUpdatingAuthUI = true;


  const { data: { session } } = await supabaseClient.auth.getSession();
 const headerArea = document.getElementById('header-auth-area');
  const mobileArea = document.getElementById('mobile-auth-area');

  // Önce her ihtimale karşı eski profil butonlarını temizle
  document.querySelectorAll('.profile-btn').forEach(b => b.remove());

  if (session) {
    // Kullanıcı giriş yapmış - profil bilgisini çek
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('username, avatar_url, role')
      .eq('id', session.user.id)
      .single();
const adminBtn = document.getElementById("admin-panel-btn");

if (adminBtn) {
  adminBtn.style.display = profile?.role === "admin" ? "inline-block" : "none";
  adminBtn.onclick = openAdminPanel;
}
    
    const avatarHTML = profile?.avatar_url
      ? `<button class="profile-btn" id="profile-btn-mobile"><img src="${profile.avatar_url}" alt="profil"></button>`
      : `<button class="profile-btn profile-btn-default" id="profile-btn-mobile">👤</button>`;

    // Header'daki signup/login butonlarını gizle (sadece hamburger kalsın, profil ikonu header'da GÖRÜNMEYECEK)
    document.querySelectorAll('#header-auth-area .signup-btn, #header-auth-area .login-btn').forEach(b => b.remove());

    // Profil ikonu sadece hamburger menü içine eklenir
    if (mobileArea) {
      mobileArea.innerHTML = avatarHTML;
    }

    // Profil butonuna tıklayınca modal aç
    document.querySelectorAll('#profile-btn-mobile').forEach(btn => {
      btn.addEventListener('click', () => openProfileModal(session, profile));
    });
  } else {
    // Giriş yapılmamış - signup/login butonlarını geri getir (varsa eksikse)
    if (headerArea && !headerArea.querySelector('.signup-btn')) {
      headerArea.insertAdjacentHTML('afterbegin', `
        <button class="signup-btn">Kayıt Ol</button>
        <button class="login-btn">Giriş Yap</button>
      `);
      attachAuthButtonListeners(headerArea);
    }
    if (mobileArea && !mobileArea.querySelector('.signup-btn')) {
      mobileArea.innerHTML = `
        <button class="signup-btn">Kayıt Ol</button>
        <button class="login-btn">Giriş Yap</button>
      `;
      attachAuthButtonListeners(mobileArea);
    }
  }

  isUpdatingAuthUI = false;
}

// Profil modalı
function openProfileModal(session, profile) {
  const modal = document.createElement('div');
  modal.classList.add('auth-modal-overlay');
  modal.innerHTML = `
    <div class="auth-modal">
      <button class="auth-close">✕</button>
      <h2>Profilim</h2>
      ${profile?.avatar_url
        ? `<img src="${profile.avatar_url}" class="profile-avatar-preview" id="avatar-preview">`
        : `<div class="profile-avatar-preview profile-avatar-default" id="avatar-preview">👤</div>`}
      <input type="file" id="avatar-upload" accept="image/*">
      <input type="text" id="profile-username" placeholder="Kullanıcı adı" value="${profile?.username || ''}">
      <button id="save-username">Kaydet</button>
      <hr style="margin:2rem 0; border-top:1px solid #333;">
      <input type="password" id="new-password" placeholder="Yeni şifre">
      <button id="change-password">Şifreyi Değiştir</button>
      <hr style="margin:2rem 0; border-top:1px solid #333;">
      <button id="logout-btn" style="background:#333;">Çıkış Yap</button>
      <p class="auth-message" id="profile-message"></p>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('.auth-close').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

  const messageEl = modal.querySelector('#profile-message');

// Avatar yükleme
  modal.querySelector('#avatar-upload').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    messageEl.textContent = "Yükleniyor...";

    try {
      const filePath = `${session.user.id}/avatar.png`;

      const { error: uploadError } = await supabaseClient.storage
        .from('Avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        messageEl.textContent = "Hata: " + uploadError.message;
        return;
      }

      const { data: publicUrlData } = supabaseClient.storage.from('Avatars').getPublicUrl(filePath);
      const newAvatarUrl = publicUrlData.publicUrl + '?t=' + Date.now();

      const { error: updateError } = await supabaseClient
        .from('profiles')
        .update({ avatar_url: newAvatarUrl })
        .eq('id', session.user.id);

      if (updateError) {
        console.error("Profile update error:", updateError);
        messageEl.textContent = "Hata: " + updateError.message;
        return;
      }

      messageEl.textContent = "Profil fotoğrafı güncellendi!";
      setTimeout(() => {
        modal.remove();
        updateAuthUI();
      }, 1500);

    } catch (err) {
      console.error("Beklenmeyen hata:", err);
      messageEl.textContent = "Beklenmeyen hata: " + err.message;
    }
  });

  // Kullanıcı adı kaydet
  modal.querySelector('#save-username').addEventListener('click', async () => {
    const newUsername = modal.querySelector('#profile-username').value;
    const { error } = await supabaseClient.from('profiles').update({ username: newUsername }).eq('id', session.user.id);
    messageEl.textContent = error ? "Hata: " + error.message : "Kullanıcı adı güncellendi!";
  });

  // Şifre değiştir
  modal.querySelector('#change-password').addEventListener('click', async () => {
    const newPassword = modal.querySelector('#new-password').value;
    if (!newPassword || newPassword.length < 6) {
      messageEl.textContent = "Şifre en az 6 karakter olmalı.";
      return;
    }
    const { error } = await supabaseClient.auth.updateUser({ password: newPassword });
    messageEl.textContent = error ? "Hata: " + error.message : "Şifre güncellendi!";
  });

  // Çıkış yap
  modal.querySelector('#logout-btn').addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
    modal.remove();
    updateAuthUI();
  });
}

// Sayfa yüklenince kontrol et (tek seferlik)
updateAuthUI();

// Giriş/çıkış olunca güncelle (tek listener, tekrar yok)
supabaseClient.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
    updateAuthUI();
  }
});
function showAnimeManager() {
    document.querySelector(".admin-content").innerHTML = `
        <h1>🎬 Anime Yönetimi</h1>

        <div class="admin-form">
            <input id="anime-title" placeholder="Anime Adı">

            <textarea id="anime-description"
            placeholder="Açıklama"></textarea>

            <input id="anime-cover"
            placeholder="Kapak URL">

            <input id="anime-banner"
            placeholder="Banner URL">

            <input id="anime-genre"
            placeholder="Tür">

            <input id="anime-studio"
            placeholder="Stüdyo">

            <input id="anime-year"
            type="number"
            placeholder="Yıl">

            <select id="anime-status">
                <option>Devam Ediyor</option>
                <option>Tamamlandı</option>
            </select>

            <button id="save-anime">
                Animeyi Kaydet
            </button>
        </div>
    `;

    document.getElementById("save-anime").onclick = saveAnime;
}
async function saveAnime() {

    const title = document.getElementById("anime-title").value;
    const description = document.getElementById("anime-description").value;
    const cover = document.getElementById("anime-cover").value;
    const banner = document.getElementById("anime-banner").value;
    const genre = document.getElementById("anime-genre").value;
    const studio = document.getElementById("anime-studio").value;
    const year = document.getElementById("anime-year").value;
    const status = document.getElementById("anime-status").value;

    if (!title) {
        alert("Anime adı boş olamaz.");
        return;
    }

    const { error } = await supabaseClient
        .from("animes")
        .insert([{
            title,
            description,
            cover_url: cover,
            banner_url: banner,
            genre,
            studio,
            year: year ? parseInt(year) : null,
            status
        }]);

    if (error) {
        console.error(error);
        alert("Hata: " + error.message);
        return;
    }

    alert("✅ Anime başarıyla eklendi!");

    showAnimeManager();
}
function openAdminPanel() {
  const panel = document.createElement("div");

  panel.className = "admin-panel-overlay";

  panel.innerHTML = `
    <div class="admin-panel">

      <div class="admin-sidebar">
    <h2>AKI</h2>

    <button id="dashboard-btn">📊</button>
<button id="anime-btn">🎬</button>
<button id="users-btn">👥</button>
<button id="news-btn">📢</button>
<button id="settings-btn">⚙️</button>
</div>

      <div class="admin-content">

    <span class="admin-close">✕</span>

<div class="admin-topbar">

    <div>
        <h1>Dashboard</h1>
        <p>AkiVerse Yönetim Paneli</p>
    </div>

    <div class="admin-profile">

        <div class="admin-avatar">
            👤
        </div>

        <div>
            <h3>Admin</h3>
            <span>Yönetici</span>
        </div>

    </div>

</div>

    <div class="admin-cards">

        <div class="admin-card">
            <h3>👥 Kullanıcılar</h3>
            <span id="total-users">...</span>
        </div>

        <div class="admin-card">
            <h3>🎬 Animeler</h3>
            <span id="total-anime">...</span>
        </div>

        <div class="admin-card">
            <h3>📢 Duyurular</h3>
            <span>0</span>
        </div>

    </div>

    <div class="admin-section">
        <h2>Hoş Geldin 👋</h2>
        <p>
            AkiVerse yönetim paneline hoş geldin.
            Soldaki menüden yönetmek istediğin bölümü seçebilirsin.
        </p>
    </div>

</div>

  `;

  document.body.appendChild(panel);
  panel.querySelector("#anime-btn").onclick = showAnimeManager;
  panel.querySelector(".admin-close").onclick = () => {
    panel.remove();
  };

  panel.onclick = (e) => {
    if (e.target === panel) panel.remove();
  };
}

async function loadAnime() {
    const { data, error } = await supabaseClient
        .from("animes")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    const container = document.getElementById("anime-list");
    if (!container) return;

    container.innerHTML = "";

    data.forEach(anime => {
        container.innerHTML += `
            <div class="anime-card"
                 onclick="window.location.href='anime.html?id=${anime.id}'"

                <img src="${anime.cover_url}" alt="${anime.title}">

                <h3>${anime.title}</h3>

                <span>${anime.genre}</span>

            </div>
        `;
    });
}

loadAnime();