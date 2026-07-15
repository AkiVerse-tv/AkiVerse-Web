// ... (Baş kısımlar aynı, sadece aşağıyı değiştiriyoruz) ...

// === KLASİK OYNATICI FONKSİYONLARI ===
function togglePlay() {
    if (video.paused) {
        video.play();
        playBtn.innerHTML = '<span class="material-icons">pause</span>';
    } else {
        video.pause();
        playBtn.innerHTML = '<span class="material-icons">play_arrow</span>';
    }
}

// DEĞİŞİKLİK 1: Sadece butonlara tıklandığında oynat/durdur
playBtn.addEventListener('click', togglePlay);
// video.addEventListener('click', togglePlay); // BU SATIRI SİLDİK (Artık videoya tıklayınca durmaz)

video.addEventListener('timeupdate', () => {
    const current = video.currentTime;
    const duration = video.duration;
    if (duration) {
        const pct = (current / duration) * 100;
        progressBar.style.width = `${pct}%`;
        currentTimeText.innerText = formatTime(current);
    }
});

video.addEventListener('loadedmetadata', () => {
    durationText.innerText = formatTime(video.duration);
});

function formatTime(time) {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

progressArea.addEventListener('click', (e) => {
    const rect = progressArea.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    video.currentTime = clickPosition * video.duration;
});

volumeSlider.addEventListener('input', (e) => {
    video.volume = e.target.value;
    video.muted = (video.volume === 0);
    updateVolumeIcon();
});

muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    volumeSlider.value = video.muted ? 0 : video.volume;
    updateVolumeIcon();
});

function updateVolumeIcon() {
    if (video.muted || video.volume === 0) {
        muteBtn.innerHTML = '<span class="material-icons">volume_off</span>';
    } else if (video.volume < 0.5) {
        muteBtn.innerHTML = '<span class="material-icons">volume_down</span>';
    } else {
        muteBtn.innerHTML = '<span class="material-icons">volume_up</span>';
    }
}

// DEĞİŞİKLİK 2: Daha güçlü tam ekran (Safari/Chrome uyumlu)
fullscreenBtn.addEventListener('click', () => {
    const elem = container;
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) { /* Safari/Chrome için */
            elem.webkitRequestFullscreen();
        }
        fullscreenBtn.innerHTML = '<span class="material-icons">fullscreen_exit</span>';
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) { /* Safari/Chrome için */
            document.webkitExitFullscreen();
        }
        fullscreenBtn.innerHTML = '<span class="material-icons">fullscreen</span>';
    }
});

// Klavye Kısayolları (Aynı kalıyor)
document.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowRight') { video.currentTime += 5; }
    else if (e.code === 'ArrowLeft') { video.currentTime -= 5; }
    else if (e.code === 'KeyF') { fullscreenBtn.click(); }
    else if (e.code === 'KeyM') { muteBtn.click(); }
});

// Başlat
initPlayer();
