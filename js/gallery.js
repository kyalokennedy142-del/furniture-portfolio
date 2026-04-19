import { db, bucket } from './supabase.js';

export let galleryItems = [];
let currentIndex = 0;

export async function loadGallery() {
  const { data, error } = await db
    .select('*')
    .eq('is_active', true)
    .order('slot_index', { ascending: true });

  if (error) {
    console.error('Load error:', error);
    const grid = document.getElementById('gallery');
    if (grid) grid.innerHTML = '<p style="text-align:center;color:#7a7a7a;padding:40px">Failed to load creatives.</p>';
    return;
  }

  galleryItems = data.map(item => ({
    ...item,
    url: bucket.getPublicUrl(item.image_path).data.publicUrl
  }));

  renderGrid();
}

export function renderGrid() {
  const grid = document.getElementById('gallery');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  // ✅ Safe assignment: check element exists first
  const countEl = document.getElementById('creativeCount');
  if (countEl) countEl.textContent = galleryItems.length;
  
  const sectionCountEl = document.getElementById('sectionCount');
  if (sectionCountEl) {
    sectionCountEl.textContent = galleryItems.length 
      ? `${galleryItems.length} creative${galleryItems.length>1?'s':''}` 
      : 'No creatives yet';
  }

  galleryItems.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'grid-item has-image';
    card.innerHTML = `
      <img src="${item.url}" alt="${item.title}" loading="lazy">
      <div class="card-details">
        <div class="card-tag">${item.client_name || 'DASA Furniture'}</div>
        <h3 class="card-title">${item.title}</h3>
        <p class="card-price">${item.price_info || ''}</p>
        <p class="card-contact">📞 ${item.contact || '0715578738'}</p>
      </div>
    `;
    card.addEventListener('click', () => openLightbox(idx));
    grid.appendChild(card);
  });
}

// Lightbox
export function openLightbox(index) {
  currentIndex = index;
  const item = galleryItems[index];
  
  const lbImg = document.getElementById('lbImg');
  const lightbox = document.getElementById('lightbox');
  
  // ✅ Just the image — no text, no details
  if (lbImg) lbImg.src = item.url;
  
  if (lightbox) {
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

export function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }
}

export function navLightbox(dir) {
  currentIndex = (currentIndex + dir + galleryItems.length) % galleryItems.length;
  const lbImg = document.getElementById('lbImg');
  if (lbImg) lbImg.src = galleryItems[currentIndex].url;
}

// Keyboard navigation
document.addEventListener('keydown', e => {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox?.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navLightbox(-1);
  if (e.key === 'ArrowRight') navLightbox(1);
});

// Close lightbox on background click
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeLightbox();
});