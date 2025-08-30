document.addEventListener('DOMContentLoaded', function () {
  const API_KEY = 'LCc8yC3V8qH2zpKDNlqx2G9jEKIw2kwPOhuNCX2a';
  const currentDate = new Date().toISOString().split("T")[0];

  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const currentImageContainer = document.getElementById('current-image-container');
  const searchHistoryList = document.getElementById('search-history');

  searchInput.setAttribute('max', currentDate);

  getCurrentImageOfTheDay();
  loadSearchHistory();

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const selectedDate = searchInput.value;
    if (selectedDate) {
      getImageOfTheDay(selectedDate);
    }
  });

  async function getCurrentImageOfTheDay() {
    try {
      const response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${currentDate}`);
      const data = await response.json();

      if (data.code === 400) throw new Error(data.msg);

      displayImage(data);
    } catch (error) {
      showError(error.message);
    }
  }

  async function getImageOfTheDay(date) {
    try {
      currentImageContainer.innerHTML = `
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i> Loading image for ${date}...
        </div>
      `;

      const response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${date}`);
      const data = await response.json();

      if (data.code === 400) throw new Error(data.msg);

      displayImage(data);
      saveSearch(date);
      addSearchToHistory();
    } catch (error) {
      showError(error.message);
    }
  }

  function displayImage(data) {
    const isVideo = data.media_type === 'video';

    currentImageContainer.innerHTML = `
      <h2 class="image-title">${data.title}</h2>
      <div class="image-date">${data.date}</div>
      ${isVideo ?
        `<iframe class="image-media" src="${data.url}" frameborder="0" allowfullscreen></iframe>` :
        `<img class="image-media" src="${data.url}" alt="${data.title}">`
      }
      <p class="image-explanation">${data.explanation}</p>
      ${data.copyright ? `<p class="image-copyright">Copyright: ${data.copyright}</p>` : ''}
    `;
  }

  function saveSearch(date) {
    let searches = JSON.parse(localStorage.getItem('apod_searches')) || [];
    if (!searches.includes(date)) {
      searches.push(date);
      localStorage.setItem('apod_searches', JSON.stringify(searches));
    }
  }

  function loadSearchHistory() {
    const searches = JSON.parse(localStorage.getItem('apod_searches')) || [];

    if (searches.length === 0) {
      searchHistoryList.innerHTML = '<li class="history-item">No search history yet</li>';
      return;
    }

    searches.sort((a, b) => new Date(b) - new Date(a));

    searchHistoryList.innerHTML = searches.map(date => `
      <li class="history-item" data-date="${date}">
        <span class="history-date">${formatDate(date)}</span>
        <button class="history-delete" data-date="${date}">
          <i class="fas fa-trash"></i>
        </button>
      </li>
    `).join('');

    document.querySelectorAll('.history-item').forEach(item => {
      const date = item.getAttribute('data-date');
      item.addEventListener('click', function (e) {
        if (!e.target.classList.contains('history-delete') && !e.target.classList.contains('fa-trash')) {
          getImageOfTheDay(date);
        }
      });
    });

    document.querySelectorAll('.history-delete').forEach(button => {
      button.addEventListener('click', function (e) {
        e.stopPropagation();
        deleteSearch(this.getAttribute('data-date'));
      });
    });
  }

  function addSearchToHistory() {
    loadSearchHistory();
  }

  function deleteSearch(date) {
    let searches = JSON.parse(localStorage.getItem('apod_searches')) || [];
    searches = searches.filter(d => d !== date);
    localStorage.setItem('apod_searches', JSON.stringify(searches));
    loadSearchHistory();
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function showError(message) {
    currentImageContainer.innerHTML = `
      <div class="error">
        <i class="fas fa-exclamation-circle"></i> Error: ${message}
      </div>
    `;
  }
});
