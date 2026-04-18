import { db, bucket } from './supabase.js';
import { galleryItems, loadGallery } from './gallery.js';

const MAX_SLOTS = 30;
let uploadSlot = null;
let editMode = true;

// Toast notification
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// Compress image before upload
function compressImage(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let { width: w, height: h } = img;
        if (w > maxWidth || h > maxWidth) {
          if (w > h) { h = h / w * maxWidth; w = maxWidth; }
          else { w = w / h * maxWidth; h = maxWidth; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Trigger upload flow
export function triggerUpload() {
  const used = new Set(galleryItems.map(i => i.slot_index));
  for (let i = 0; i < MAX_SLOTS; i++) {
    if (!used.has(i)) { uploadSlot = i; break; }
  }
  document.getElementById('fileInput').click();
}

// Handle file selection & upload
export async function handleUpload(e) {
  const file = e.target.files[0];
  if (!file || uploadSlot === null) return;
  
  try {
    const slotEl = document.querySelector(`[data-slot="${uploadSlot}"]`);
    if (slotEl) slotEl.innerHTML = '<div class="empty-slot"><div class="empty-icon">⏳</div><div class="empty-text">Uploading…</div></div>';
    
    const compressed = await compressImage(file);
    const fileName = `dasa/creative-${Date.now()}.jpg`;
    
    // Upload to Storage
    const { error: uploadError } = await bucket.upload(fileName, 
      await (await fetch(compressed)).blob(), 
      { contentType: 'image/jpeg', upsert: true }
    );
    if (uploadError) throw uploadError;
    
    // Save to Database
    const { error: dbError } = await db.insert({
      slot_index: uploadSlot,
      image_path: fileName,
      title: 'Premium Velvet Bed',
      price_info: '4by6 @KSh 13,000 | 5by6 @KSh 15,000 | 6by6 @KSh 19,000',
      contact: '0715578738',
      tagline: 'Luxury Made Affordable',
      client_name: 'DASA FURNITURE',
      is_active: true
    });
    if (dbError) throw dbError;
    
    toast('✅ Creative uploaded!');
    loadGallery();
  } catch (err) {
    console.error('Upload error:', err);
    toast('❌ Upload failed: ' + err.message);
    loadGallery();
  }
  e.target.value = '';
  uploadSlot = null;
}

// Delete item
export async function deleteItem(slot, event) {
  event.stopPropagation();
  if (!confirm('Remove this creative from portfolio?')) return;
  
  try {
    await db.delete().eq('slot_index', slot);
    toast('✅ Creative removed');
    loadGallery();
  } catch (err) {
    toast('❌ Delete failed: ' + err.message);
  }
}

// Clear all
export async function clearAll() {
  if (!confirm('⚠️ Delete ALL creatives? This cannot be undone.')) return;
  try {
    await db.delete().neq('id', '00000000-0000-0000-0000-000000000000');
    toast('✅ Portfolio cleared');
    loadGallery();
  } catch (err) {
    toast('❌ Clear failed: ' + err.message);
  }
}

// Copy client link
export function copyLink() {
  const cleanUrl = location.origin + location.pathname.replace('admin.html', 'index.html') + '?preview';
  navigator.clipboard.writeText(cleanUrl).then(() => toast('✅ Client link copied!'));
}

// Toggle preview mode
export function togglePreview() {
  editMode = !editMode;
  document.body.classList.toggle('preview-mode', !editMode);
  toast(editMode ? '✏️ Edit mode active' : '👁 Preview mode — client view');
  loadGallery();
}