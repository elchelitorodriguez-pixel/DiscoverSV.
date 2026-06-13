// ===== NAVBAR SCROLL EFFECT =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) {
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
});

// ===== MOBILE MENU (HAMBURGER) =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    // Simple toggle logic, you can enhance it via CSS
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
  });
}

// ===== RENDER CARDS =====
function renderCards(data, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  if (data.length === 0) {
    container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding: 40px;">No se encontraron destinos con esos criterios.</p>';
    return;
  }

  data.forEach(d => {
    const card = document.createElement('div');
    card.className = 'dest-card';
    card.onclick = () => openModal(d);

    // Ensure correct path based on whether we are in index.html or pages/*.html
    let imgPath = d.image;
    if (imgPath && imgPath.startsWith('img') && !window.location.pathname.includes('pages/')) {
      imgPath = `pages/${d.image}`;
    } else if (imgPath && imgPath.startsWith('pages/img') && window.location.pathname.includes('pages/')) {
      imgPath = d.image.replace('pages/', '');
    }

    const tagsHtml = (d.tags || []).map(t => `<span>${t}</span>`).join('');

    card.innerHTML = `
      <div class="dest-img" style="background-image: url('${imgPath}')">
        <div class="dest-emoji">${d.emoji || ''}</div>
      </div>
      <div class="dest-info">
        <h3>${d.name}</h3>
        <p>${(d.desc || '').substring(0, 100)}...</p>
        <div class="dest-tags">${tagsHtml}</div>
      </div>
    `;
    container.appendChild(card);
  });
}

// ===== FILTER SETUP (FOR CIUDADES.HTML, ETC) =====
function setupFilter(data, containerId, searchId, filterBtns) {
  let activeFilter = 'todos';
  let searchQuery = '';

  function apply() {
    let res = data;
    if (activeFilter !== 'todos') {
      const activeLower = activeFilter.toLowerCase();
      res = res.filter(d => {
        const catMatch = d.categoria && d.categoria.toLowerCase() === activeLower;
        const subMatch = d.subcat && d.subcat.toLowerCase() === activeLower;
        const diffMatch = d.dificultad && d.dificultad.toLowerCase().includes(activeLower);
        const nameMatch = d.name && d.name.toLowerCase().includes(activeLower);
        const descMatch = d.desc && d.desc.toLowerCase().includes(activeLower);
        const tagsMatch = d.tags && d.tags.some(t => t.toLowerCase().includes(activeLower));
        return catMatch || subMatch || diffMatch || nameMatch || descMatch || tagsMatch;
      });
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      res = res.filter(d => 
        d.name.toLowerCase().includes(q) || 
        (d.desc && d.desc.toLowerCase().includes(q)) ||
        (d.tags && d.tags.some(t => t.toLowerCase().includes(q)))
      );
    }
    renderCards(res, containerId);
  }

  if (filterBtns) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        apply();
      });
    });
  }

  const searchInput = document.getElementById(searchId);
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      apply();
    });
  }

  apply();
}

// ===== MAP INIT (OPTIONAL, AS LEAFLET COMPONENT) =====
function initCategoryMap(containerId, data) {
  // If user wants a general Leaflet map for all cards, logic goes here.
  // For the individual card detail map, it's handled in the Modal below.
}

// ===== MODAL (DETAIL VIEW) LOGIC =====
let modalOverlay = null;

function openModal(d) {
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  // Path resolution for modal header image
  let imgPath = d.image;
  if (imgPath && imgPath.startsWith('img') && !window.location.pathname.includes('pages/')) {
    imgPath = `pages/${d.image}`;
  } else if (imgPath && imgPath.startsWith('pages/img') && window.location.pathname.includes('pages/')) {
    imgPath = d.image.replace('pages/', '');
  }

  const nameForMap = encodeURIComponent(d.name + ", El Salvador");

  modalOverlay.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" onclick="closeModal()">&times;</button>
      <div class="modal-header" style="background-image: url('${imgPath}')"></div>
      <div class="modal-body">
        <h2>${d.emoji || ''} ${d.name}</h2>
        <p>
          <strong>Departamento:</strong> ${d.depto || 'N/A'} | 
          <strong>Dificultad:</strong> ${d.dificultad || 'N/A'} | 
          <strong>Mejor época:</strong> ${d.epoca || 'N/A'}
        </p>
        <p>${d.desc || ''}</p>
        <p>${d.desc2 || ''}</p>
        
        <div class="location-section">
          <div class="location-title">UBICACI&Oacute;N EN GOOGLE MAPS</div>
          <div class="map-container">
            <a href="https://maps.google.com/?q=${nameForMap}" target="_blank" class="open-maps-btn">
              Abrir en Maps <span style="font-family:Arial; font-weight:normal;">↗</span>
            </a>
            <iframe 
              width="100%" 
              height="100%" 
              frameborder="0" 
              style="border:0;" 
              allowfullscreen="" 
              loading="lazy" 
              referrerpolicy="no-referrer-when-downgrade" 
              src="https://maps.google.com/maps?q=${nameForMap}&t=m&z=15&ie=UTF8&iwloc=&output=embed">
            </iframe>
          </div>
        </div>
      </div>
    </div>
  `;

  // Use requestAnimationFrame to ensure the modal takes CSS transition
  requestAnimationFrame(() => {
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // prevent background scrolling
  });
}

function closeModal() {
  if (modalOverlay) {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Make closeModal accessible globally
window.closeModal = closeModal;
window.setupFilter = setupFilter;
window.renderCards = renderCards;
window.initCategoryMap = initCategoryMap;
