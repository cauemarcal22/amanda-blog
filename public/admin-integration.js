// Integration script to load portfolio data from Supabase into the main blog
(async function() {
  const SUPABASE_URL = window.location.hostname === 'localhost'
    ? null
    : document.querySelector('meta[name="supabase-url"]')?.content;

  const SUPABASE_ANON_KEY = window.location.hostname === 'localhost'
    ? null
    : document.querySelector('meta[name="supabase-key"]')?.content;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.log('Using static portfolio data');
    return;
  }

  try {
    // Fetch portfolio items from Supabase
    const response = await fetch(`${SUPABASE_URL}/rest/v1/portfolio_items?is_active=eq.true&order=order_position.asc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch portfolio data');
    }

    const items = await response.json();

    if (items && items.length > 0) {
      // Update portfolio data in the existing script
      updatePortfolioData(items);

      // Track page visit
      trackPageVisit();
    }
  } catch (error) {
    console.error('Error loading portfolio data:', error);
  }

  function updatePortfolioData(items) {
    // Convert database items to the format expected by blog-script.js
    const portfolioData = {};

    items.forEach(item => {
      portfolioData[item.company_slug] = {
        title: `Campanha ${item.company_name}`,
        subtitle: item.category,
        videoUrl: item.video_url || '',
        localImages: item.local_images_path || '',
        images: item.images || [],
        description: item.description_html || '',
        stats: item.stats || []
      };
    });

    // Update the global portfolioData variable if it exists
    if (typeof window.portfolioData !== 'undefined') {
      window.portfolioData = { ...window.portfolioData, ...portfolioData };
    }

    // Update portfolio cards in the DOM
    updatePortfolioCards(items);
  }

  function updatePortfolioCards(items) {
    const portfolioGrid = document.querySelector('.portfolio-grid');
    if (!portfolioGrid) return;

    portfolioGrid.innerHTML = items.map(item => {
      const results = item.results || [];
      const socialLinks = item.social_links || {};

      return `
        <div class="portfolio-card" data-company="${item.company_slug}" data-category="${item.category}">
          <div class="card-image">
            <div class="brand-logo">
              <i class="${item.brand_icon}"></i>
            </div>
          </div>
          <div class="card-content">
            <h3 class="brand-name">${item.company_name}</h3>
            <span class="brand-category">${getCategoryLabel(item.category)}</span>
            <div class="campaign-results">
              ${results.map(result => `
                <div class="result">
                  <span class="result-value">${result.value}</span>
                  <span class="result-name">${result.name}</span>
                </div>
              `).join('')}
            </div>
            <div class="card-actions">
              <a href="#" class="action-link campaign-link" data-campaign="${item.company_slug}">Ver Completo</a>
              ${Object.entries(socialLinks).map(([platform, url]) => `
                <a href="${url}" target="_blank" class="action-link">
                  <i class="fab fa-${platform === 'website' ? 'globe' : platform}"></i>
                </a>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function getCategoryLabel(category) {
    const labels = {
      'beleza': 'Beleza & Cosméticos',
      'moda': 'Moda & Lifestyle',
      'alimentos': 'Alimentos',
      'supermercados': 'Supermercados',
      'tecnologia': 'Tecnologia',
      'outros': 'Outros'
    };
    return labels[category] || category;
  }

  async function trackPageVisit() {
    try {
      const data = {
        page_url: window.location.pathname,
        visitor_ip: null, // Will be set by server
        user_agent: navigator.userAgent,
        referrer: document.referrer || null
      };

      await fetch(`${SUPABASE_URL}/rest/v1/site_analytics`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Error tracking visit:', error);
    }
  }
})();
