// Mobile Navigation Toggle
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a nav link
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
  });
});

// Active Navigation Link
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let current = '';

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;

    if (pageYOffset >= sectionTop - 200) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// Animated Counter for Impact Metrics
function animateCounter(element, target, duration = 2000) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }

    if (target >= 1000000) {
      element.textContent = '+' + (current / 1000000).toFixed(1) + 'M';
    } else if (target >= 1000) {
      element.textContent = '+' + (current / 1000).toFixed(0) + 'K';
    } else {
      element.textContent = '+' + Math.floor(current);
    }
  }, 16);
}

// Intersection Observer for Metrics Animation
const metricsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
      entry.target.classList.add('animated');
      const numberElement = entry.target.querySelector('.metric-number');
      const targetValue = parseInt(numberElement.getAttribute('data-count'));
      animateCounter(numberElement, targetValue);
    }
  });
}, { threshold: 0.5 });

// Observe all metric cards
document.querySelectorAll('.metric-card').forEach(card => {
  metricsObserver.observe(card);
});

// Portfolio Filters
const filterBtns = document.querySelectorAll('.filter-btn');
const allPortfolioCards = document.querySelectorAll('.portfolio-card');
const filterSelect = document.getElementById('portfolio-filter-select');

// Function to filter portfolio cards
function filterPortfolio(filterValue) {
  allPortfolioCards.forEach(card => {
    if (filterValue === 'todas') {
      card.classList.remove('hidden');
    } else {
      const cardCategory = card.getAttribute('data-category');
      if (cardCategory === filterValue) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    }
  });
}

// Desktop filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filterValue = btn.getAttribute('data-filter');
    filterPortfolio(filterValue);
  });
});

// Mobile filter dropdown
if (filterSelect) {
  filterSelect.addEventListener('change', (e) => {
    const filterValue = e.target.value;
    filterPortfolio(filterValue);
  });
}

// Campaign Detail Modal
const campaignLinks = document.querySelectorAll('.campaign-link');
const modal = document.getElementById('portfolio-modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.querySelector('.modal-close');

// Function to extract campaign data from HTML
function getCampaignDataFromHTML(campaignId) {
  const card = document.querySelector(`[data-company="${campaignId}"]`);
  if (!card) return null;

  const campaignData = card.querySelector('.campaign-data');
  if (!campaignData) return null;

  const title = campaignData.querySelector('.campaign-title')?.textContent || '';
  const subtitle = campaignData.querySelector('.campaign-subtitle')?.textContent || '';
  const videoUrl = campaignData.querySelector('.campaign-video')?.textContent || '';
  const imagesText = campaignData.querySelector('.campaign-images')?.textContent || '';
  const description = campaignData.querySelector('.campaign-description')?.innerHTML || '';
  const statsText = campaignData.querySelector('.campaign-stats')?.textContent || '';

  // Parse images (comma separated)
  const images = imagesText.split(',').map(img => img.trim()).filter(img => img);

  // Parse stats (format: "value|label,value|label,...")
  const stats = statsText.split(',').map(stat => {
    const [number, label] = stat.trim().split('|');
    return { number: number?.trim() || '', label: label?.trim() || '' };
  }).filter(stat => stat.number);

  return {
    title,
    subtitle,
    videoUrl,
    images,
    description,
    stats
  };
}

// Function to check if video exists
async function checkVideoExists(videoUrl) {
  try {
    const response = await fetch(videoUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    return false;
  }
}

// Open modal when clicking on campaign link
campaignLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();

    const campaignId = link.getAttribute('data-campaign');
    const data = getCampaignDataFromHTML(campaignId);

    if (data) {
      loadModalContent(data, campaignId);
    }
  });
});

// Close modal
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

function closeModal() {
  // Parar e resetar vídeo da campanha
  const modalVideo = modal.querySelector('.campaign-video-player');
  if (modalVideo) {
    modalVideo.pause();
    modalVideo.currentTime = 0;
    modalVideo.src = ''; // Limpa o src para garantir que pare completamente
  }

  // Parar vídeos do carousel se existirem
  const carouselVideos = modal.querySelectorAll('.carousel-slide video');
  carouselVideos.forEach(video => {
    video.pause();
    video.currentTime = 0;
  });

  modal.style.display = 'none';
  document.body.style.overflow = 'auto';
}

// Load modal content
async function loadModalContent(data, companyId) {
  // Show loading state
  modal.style.display = 'block';
  document.body.style.overflow = 'hidden';
  modalBody.innerHTML = `
    <div style="text-align: center; padding: 3rem;">
      <div style="display: inline-block; width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #8b5cf6; border-radius: 50%; animation: spin 1s linear infinite;"></div>
      <p style="margin-top: 1rem; color: #666;">Carregando campanha...</p>
    </div>
  `;

  // Get campaign card from HTML
  const campaignCard = document.querySelector(`[data-company="${companyId}"]`);
  const campaignData = campaignCard.querySelector('.campaign-data');

  // Extract video element from HTML
  const videoContainer = campaignData.querySelector('.campaign-video-container');
  const videoHTML = videoContainer ? videoContainer.innerHTML : '';

  // Extract images from HTML
  const carouselContainer = campaignData.querySelector('.campaign-carousel-container');
  const imagesHTML = carouselContainer ? Array.from(carouselContainer.querySelectorAll('img')).map((img, index) => `
    <div class="carousel-slide">
      <img src="${img.src}" alt="${img.alt || 'Foto ' + (index + 1) + ' da campanha'}" class="carousel-image" />
    </div>
  `).join('') : `
    <div class="carousel-slide">Foto 1 da campanha</div>
    <div class="carousel-slide">Foto 2 da campanha</div>
    <div class="carousel-slide">Foto 3 da campanha</div>
  `;

  modalBody.innerHTML = `
    <div class="campaign-details">
      <div class="campaign-header">
        <h2 class="campaign-title">${data.title}</h2>
        <p class="campaign-subtitle">${data.subtitle}</p>
      </div>

      <div class="campaign-video">
        ${videoHTML || `
          <div class="video-placeholder">
            <i class="fas fa-play-circle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
            <p>Vídeo publicitário produzido por Amanda Lima</p>
            <small style="color: #666; font-size: 0.8rem;">Vídeo será adicionado em breve</small>
          </div>
        `}
      </div>

      <div class="campaign-carousel">
        <h3 style="margin-bottom: 1rem; color: var(--text-dark);">Fotos da Campanha</h3>
        <div class="carousel-container">
          <div class="carousel-slides" id="carousel-slides">
            ${imagesHTML}
          </div>
          <button class="carousel-nav carousel-prev"><</button>
          <button class="carousel-nav carousel-next">></button>
        </div>
      </div>

      <div class="campaign-description">
        ${data.description}
      </div>

      <div class="campaign-stats">
        ${data.stats.map(stat => `
          <div class="stat-item">
            <span class="stat-number">${stat.number}</span>
            <span class="stat-label">${stat.label}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Initialize carousel
  initCarousel();
}

// Carousel functionality
function initCarousel() {
  const slides = document.getElementById('carousel-slides');
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');
  let currentSlide = 0;
  const totalSlides = slides.children.length;
  
  prevBtn.addEventListener('click', () => {
    currentSlide = currentSlide === 0 ? totalSlides - 1 : currentSlide - 1;
    updateCarousel();
  });
  
  nextBtn.addEventListener('click', () => {
    currentSlide = currentSlide === totalSlides - 1 ? 0 : currentSlide + 1;
    updateCarousel();
  });
  
  function updateCarousel() {
    slides.style.transform = `translateX(-${currentSlide * 100}%)`;
  }
}

// Contact Form
const contactForm = document.getElementById('contact-form');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const formData = new FormData(contactForm);
  const name = formData.get('name');
  const email = formData.get('email');
  const company = formData.get('company');
  const message = formData.get('message');
  
  // Create WhatsApp message
  let whatsappMessage = `Olá Amanda! Me chamo ${name}.`;
  if (company) {
    whatsappMessage += ` Represento a empresa ${company}.`;
  }
  whatsappMessage += `\n\n${message}`;
  whatsappMessage += `\n\nMeu e-mail: ${email}`;
  
  // Encode message for URL
  const encodedMessage = encodeURIComponent(whatsappMessage);
  const whatsappUrl = `https://wa.me/5511912345678?text=${encodedMessage}`;
  
  // Open WhatsApp
  window.open(whatsappUrl, '_blank');
  
  // Reset form
  contactForm.reset();
  
  // Show success message
  alert('Mensagem preparada! Você será direcionado para o WhatsApp.');
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

// Observe all sections for animations
document.querySelectorAll('section').forEach(section => {
  section.classList.add('fade-in');
  observer.observe(section);
});

// Header scroll effect
window.addEventListener('scroll', () => {
  const header = document.querySelector('.header');
  if (window.scrollY > 100) {
    header.style.background = 'rgba(137, 98, 160, 0.95)';
    header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
  } else {
    header.style.background = 'rgba(137, 98, 160, 0.95)';
    header.style.boxShadow = 'none';
  }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modal && modal.style.display === 'block') {
      closeModal();
    }
    // Também fechar o modal da galeria se estiver aberto
    if (galleryModal && galleryModal.classList.contains('active')) {
      closeGalleryModal();
    }
  }
});

// Prevent modal content clicks from closing modal
modalBody.addEventListener('click', (e) => {
  e.stopPropagation();
});

// Loading animation
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  setTimeout(() => {
    document.body.style.transition = 'opacity 0.5s ease';
    document.body.style.opacity = '1';
  }, 100);
});

// Portfolio cards hover effect enhancement
allPortfolioCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.cursor = 'pointer';
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.cursor = 'default';
  });
});

// Add click instruction to portfolio cards
allPortfolioCards.forEach(card => {
  const instruction = document.createElement('div');
  instruction.style.cssText = `
    position: absolute;
    bottom: 4.5rem;
    left: 50%;
    transform: translateX(-50%);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
    white-space: nowrap;
    z-index: 10;
  `;
  
  card.style.position = 'relative';
  card.appendChild(instruction);
  
  card.addEventListener('mouseenter', () => {
    instruction.style.opacity = '1';
  });
  
  card.addEventListener('mouseleave', () => {
    instruction.style.opacity = '0';
  });
});

// ========================================
// SOCIAL GALLERY FUNCTIONALITY - FEED ESTILO INSTAGRAM
// ========================================

// DOM elements - serão inicializados quando o DOM carregar
let galleryGrid = null;
let galleryModal = null;
let galleryModalClose = null;
let galleryModalOverlay = null;

// Inicializar vídeos do HTML
function initializeVideoGallery() {
  const galleryItems = document.querySelectorAll('#gallery-grid .gallery-item');
  console.log('Inicializando galeria de vídeos. Items encontrados:', galleryItems.length);

  galleryItems.forEach(item => {
    const video = item.querySelector('.gallery-item-video');

    if (!video) {
      console.warn('Item sem vídeo encontrado:', item);
      return;
    }

    // Adicionar cursor pointer
    item.style.cursor = 'pointer';

    // Click no item: abre modal direto (estilo Instagram)
    item.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('Clique no vídeo detectado');
      openVideoModal(item);
    });

    // Hover: mostrar overlay
    item.addEventListener('mouseenter', function() {
      const overlay = item.querySelector('.gallery-item-overlay');
      if (overlay) {
        overlay.style.opacity = '1';
      }
    });

    item.addEventListener('mouseleave', function() {
      const overlay = item.querySelector('.gallery-item-overlay');
      if (overlay) {
        overlay.style.opacity = '0';
      }
    });
  });
}

// Abrir modal com vídeo
function openVideoModal(galleryItem) {
  console.log('Abrindo modal de vídeo');
  const videoSrc = galleryItem.getAttribute('data-video');
  console.log('URL do vídeo:', videoSrc);

  if (!videoSrc) {
    console.error('URL do vídeo não encontrada!');
    return;
  }

  const caption = galleryItem.querySelector('.gallery-item-caption')?.textContent || '';
  const stats = galleryItem.querySelectorAll('.gallery-item-stats .stat');

  // Extrair números das estatísticas
  const likes = stats[0]?.textContent.trim() || '0';
  const comments = stats[1]?.textContent.trim() || '0';
  const views = stats[2]?.textContent.trim() || '0';

  // Pausar vídeo da galeria
  const galleryVideo = galleryItem.querySelector('.gallery-item-video');
  if (galleryVideo) {
    galleryVideo.pause();
    galleryVideo.currentTime = 0;
  }

  // Atualizar modal
  const modalVideo = document.getElementById('modal-post-video');
  const modalVideoSource = modalVideo?.querySelector('source');

  if (!modalVideo || !modalVideoSource) {
    console.error('Elementos do modal não encontrados!');
    return;
  }

  // Limpar vídeo anterior
  modalVideo.pause();
  modalVideo.currentTime = 0;

  // Configurar novo vídeo
  modalVideoSource.src = videoSrc;
  modalVideo.load();

  // Atualizar informações do modal
  const captionEl = document.getElementById('modal-post-caption');
  const likesEl = document.getElementById('modal-likes');
  const commentsEl = document.getElementById('modal-comments');
  const viewsEl = document.getElementById('modal-views');

  if (captionEl) captionEl.textContent = caption;
  if (likesEl) likesEl.textContent = likes;
  if (commentsEl) commentsEl.textContent = comments;
  if (viewsEl) viewsEl.textContent = views;

  // Mostrar modal
  if (!galleryModal) {
    console.error('Modal não encontrado!');
    return;
  }

  console.log('Mostrando modal');
  galleryModal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Reproduzir vídeo após um pequeno delay para garantir que o modal está visível
  setTimeout(() => {
    modalVideo.play().catch(err => {
      console.error('Erro ao reproduzir vídeo:', err);
      // Se falhar, mostrar controles para o usuário clicar manualmente
      modalVideo.controls = true;
    });
  }, 300);
}

// Fechar modal
function closeGalleryModal() {
  const modalVideo = document.getElementById('modal-post-video');

  // Pausar vídeo do modal
  if (modalVideo) {
    modalVideo.pause();
    modalVideo.currentTime = 0;
  }

  galleryModal.classList.remove('active');
  document.body.style.overflow = 'auto';
}

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && galleryModal && galleryModal.classList.contains('active')) {
    closeGalleryModal();
  }
});

// Initialize gallery on page load
document.addEventListener('DOMContentLoaded', function() {
  // Inicializar elementos do DOM
  galleryGrid = document.getElementById('gallery-grid');
  galleryModal = document.getElementById('gallery-modal');
  galleryModalClose = document.querySelector('.gallery-modal-close');
  galleryModalOverlay = document.querySelector('.gallery-modal-overlay');

  console.log('DOM carregado. Elementos encontrados:', {
    galleryGrid: !!galleryGrid,
    galleryModal: !!galleryModal,
    galleryModalClose: !!galleryModalClose,
    galleryModalOverlay: !!galleryModalOverlay
  });

  if (document.getElementById('galeria')) {
    initializeVideoGallery();

    // Configurar eventos do modal
    if (galleryModalClose) {
      galleryModalClose.addEventListener('click', closeGalleryModal);
    }
    if (galleryModalOverlay) {
      galleryModalOverlay.addEventListener('click', closeGalleryModal);
    }
  }
});

// ========================================
// ABOUT SECTION FUNCTIONALITY
// ========================================

async function loadAboutSection() {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      console.warn('Supabase credentials not available');
      loadDefaultAboutPhoto();
      return;
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/about_section?select=*&limit=1`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (data.length > 0) {
        const aboutData = data[0];

        if (aboutData.profile_photo_url || aboutData.background_image_url) {
          const photoUrl = aboutData.profile_photo_url || aboutData.background_image_url;
          setAboutBackgroundPhoto(photoUrl);

          if (aboutData.face_detection_enabled) {
            await detectFaceAndHighlight(photoUrl, aboutData.highlight_color || '#a82b83');
          }
        } else {
          loadDefaultAboutPhoto();
        }

        if (aboutData.main_text) {
          const mainTextEl = document.getElementById('about-main-text');
          if (mainTextEl) mainTextEl.textContent = aboutData.main_text;
        }

        if (aboutData.work_style_text) {
          const workTextEl = document.getElementById('about-work-text');
          if (workTextEl) workTextEl.textContent = aboutData.work_style_text;
        }

        // Load profile icon photo
        if (aboutData.profile_photo_url) {
          const profileIcon = document.getElementById('about-profile-icon');
          if (profileIcon) {
            profileIcon.innerHTML = `<img src="${aboutData.profile_photo_url}" alt="Amanda Lima" />`;
          }
        }
      } else {
        loadDefaultAboutPhoto();
      }
    } else {
      loadDefaultAboutPhoto();
    }
  } catch (error) {
    console.error('Erro ao carregar seção sobre:', error);
    loadDefaultAboutPhoto();
  }
}

function setAboutBackgroundPhoto(photoUrl) {
  const bgImage = document.getElementById('about-bg-image');
  if (bgImage) {
    bgImage.src = photoUrl;
    bgImage.onerror = () => {
      loadDefaultAboutPhoto();
    };
  }
}

function loadDefaultAboutPhoto() {
  const bgImage = document.getElementById('about-bg-image');
  if (bgImage) {
    bgImage.src = 'src/img.jpeg';
  }
}

async function detectFaceAndHighlight(photoUrl, highlightColor) {
  try {
    const canvas = document.getElementById('face-detection-canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      try {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
        document.head.appendChild(script);

        script.onload = async () => {
          await faceapi.nets.tinyFaceDetector.load('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/');
          const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions());

          if (detections && detections.length > 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = highlightColor;
            ctx.lineWidth = 4;
            ctx.globalAlpha = 0.7;

            detections.forEach(detection => {
              const { x, y, width, height } = detection.box;
              const radius = Math.max(width, height) / 2;

              ctx.beginPath();
              ctx.ellipse(x + width / 2, y + height / 2, radius, radius * 1.1, 0, 0, Math.PI * 2);
              ctx.stroke();
            });

            ctx.globalAlpha = 1;
          }
        };

        script.onerror = () => {
          console.warn('Face-API library não disponível');
        };
      } catch (error) {
        console.warn('Detecção facial não disponível:', error);
      }
    };

    img.onerror = () => {
      console.warn('Falha ao carregar imagem para detecção facial');
    };

    img.src = photoUrl;
  } catch (error) {
    console.warn('Erro na detecção facial:', error);
  }
}

// Initialize about section on page load
if (document.getElementById('sobre')) {
  loadAboutSection();
}