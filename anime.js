const SUPABASE_URL = "https://bgredztudnalvidreeot.supabase.co";
const SUPABASE_KEY = "sb_publishable_aZXuIfSJFFoNObyUFmeYKg_wtQOaS-8";

let supabaseClient;

// 1. Supabase Başlatma
if (window.supabase) {
    try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    } catch (e) {
        showGlobalError("Supabase bağlantısı kurulamadı: " + e.message);
    }
} else {
    showGlobalError("Supabase kütüphanesi yüklenemedi!");
}

const animeId = new URLSearchParams(window.location.search).get("id");

if (supabaseClient) {
    loadAnime();
}

function showGlobalError(msg) {
    const page = document.getElementById("anime-page");
    if (page) {
        page.innerHTML = `
            <div style="color: #ff4a4a; text-align: center; padding: 50px; font-family: sans-serif; background: #08070d; min-height: 100vh;">
                <h2 style="font-size: 1.5rem; margin-bottom: 10px;">⚠️ Bir Sorun Oluştu</h2>
                <p style="font-size: 1rem; color: #ccc;">${msg}</p>
            </div>
        `;
    }
}

async function loadAnime() {
    const page = document.getElementById("anime-page");

    if (!animeId) {
        showGlobalError("Anime ID parametresi eksik!");
        return;
    }

    try {
        // 1. Anime Bilgilerini Çek
        const { data: anime, error: animeError } = await supabaseClient
            .from("animes")
            .select("*")
            .eq("id", animeId)
            .single();

        if (animeError || !anime) {
            showGlobalError("Anime bulunamadı!");
            return;
        }

        // 2. Sezonları Çek
        const { data: seasons, error: seasonsError } = await supabaseClient
            .from("seasons")
            .select("*")
            .eq("anime_id", animeId)
            .order("season_number", { ascending: true });

        // 3. Bölümleri Çek
        let episodes = [];
        if (seasons && seasons.length > 0) {
            const seasonIds = seasons.map(s => s.id);
            const { data: eps, error: epsError } = await supabaseClient
                .from("episodes")
                .select("*")
                .in("season_id", seasonIds)
                .order("episode_number", { ascending: true });
            
            if (!epsError && eps) {
                episodes = eps;
            }
        }

        // HTML Arayüzünü Oluştur
        page.innerHTML = `
            <div class="banner-container">
                <img class="anime-banner" src="${anime.banner_url || ''}" alt="${anime.title}">
                <div class="banner-overlay"></div>
            </div>

            <div class="anime-container">
                <div class="anime-sidebar">
                    <img class="anime-cover" src="${anime.cover_url || ''}" alt="${anime.title}">
                </div>

                <div class="anime-details-card">
                    <h1 class="anime-title">${anime.title}</h1>
                    
                    <div class="anime-meta">
                        <span class="meta-badge genre">${anime.genre || 'Belirtilmemiş'}</span>
                        <span class="meta-badge studio">${anime.studio || 'Belirtilmemiş'}</span>
                        <span class="meta-badge year">${anime.year || 'Belirtilmemiş'}</span>
                        <span class="meta-badge status">${anime.status || 'Belirtilmemiş'}</span>
                    </div>

                    <p class="anime-description">${anime.description || 'Bu anime için henüz bir açıklama eklenmemiş.'}</p>

                    <button class="watch-btn" id="start-watching-btn">
                        <span class="play-icon">▶</span> AkiPlayer ile İzle
                    </button>
                </div>
            </div>

            <div class="episodes-section">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px;">
                    <h2 class="section-title" style="margin-bottom: 0;">📺 Bölümler</h2>
                    
                    ${seasons && seasons.length > 1 ? `
                        <select id="season-selector" style="background: rgba(25, 20, 35, 0.8); color: white; border: 1px solid rgba(138, 43, 226, 0.4); padding: 10px 20px; border-radius: 8px; outline: none; font-weight: 600; cursor: pointer;">
                            ${seasons.map(s => `<option value="${s.id}">${s.season_name || `${s.season_number}. Sezon`}</option>`).join("")}
                        </select>
                    ` : ""}
                </div>

                <div class="episodes-grid" id="episodes-wrapper"></div>
            </div>
        `;

        const episodesWrapper = document.getElementById("episodes-wrapper");
        const startWatchingBtn = document.getElementById("start-watching-btn");

        function renderEpisodes(activeSeasonId) {
            const filteredEpisodes = episodes.filter(ep => ep.season_id === activeSeasonId);

            if (filteredEpisodes.length === 0) {
                episodesWrapper.innerHTML = `<p style="padding: 20px; color: #888;">Bu sezona ait bölüm bulunamadı.</p>`;
                return;
            }

            // GÜNCEL YÖNLENDİRME: playermenu.html?id=ep.id
            episodesWrapper.innerHTML = filteredEpisodes.map(ep => {
                const playLink = `playermenu.html?id=${ep.id}`;
                
                return `
                    <div class="episode-card" onclick="window.location.href='${playLink}'" style="cursor: pointer; display: flex; align-items: center; background: rgba(25, 20, 35, 0.4); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 15px; gap: 15px; transition: all 0.3s ease;">
                        <div style="width: 120px; height: 70px; background: url('${ep.thumbnail_url || ''}') center/cover, rgba(255,255,255,0.05); border-radius: 8px; flex-shrink: 0;"></div>
                        <div class="episode-info">
                            <h3 style="font-size: 1rem; color: #fff; margin-bottom: 5px;">${ep.episode_number}. Bölüm</h3>
                            <p style="font-size: 0.85rem; color: #aaa;">${ep.title || 'Bölüm Adı Belirtilmemiş'}</p>
                        </div>
                    </div>
                `;
            }).join("");
        }

        if (seasons && seasons.length > 0) {
            const firstSeasonId = seasons[0].id;
            renderEpisodes(firstSeasonId);

            // ANA BUTON GÜNCELLEMESİ: playermenu.html?id=ep.id
            startWatchingBtn.onclick = () => {
                const firstEps = episodes.filter(ep => ep.season_id === firstSeasonId);
                if (firstEps.length > 0) {
                    window.location.href = `playermenu.html?id=${firstEps[0].id}`;
                } else {
                    alert("Bu animeye ait oynatılabilir bölüm bulunamadı!");
                }
            };

            const selector = document.getElementById("season-selector");
            if (selector) {
                selector.onchange = (e) => renderEpisodes(e.target.value);
            }
        }
    } catch (err) {
        showGlobalError(`Çalışma Hatası: ${err.message}`);
    }
}
