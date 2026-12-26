const body = document.body;
const languageBtn = document.getElementById('languageBtn');
const themeBtn = document.getElementById('themeBtn');
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const toast = document.getElementById('toast');
let currentLanguage = 'en';
let trafficChart;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function setLanguage(language) {
  currentLanguage = language;
  const isArabic = language === 'ar';
  body.dir = isArabic ? 'rtl' : 'ltr';
  document.documentElement.lang = language;
  document.querySelectorAll('[data-en][data-ar]').forEach(el => {
    el.textContent = isArabic ? el.dataset.ar : el.dataset.en;
  });
  languageBtn.textContent = isArabic ? 'EN' : 'ع';
  if (trafficChart) {
    trafficChart.options.scales.x.reverse = isArabic;
    trafficChart.update();
  }
}

languageBtn.addEventListener('click', () => setLanguage(currentLanguage === 'en' ? 'ar' : 'en'));

themeBtn.addEventListener('click', () => {
  body.classList.toggle('light');
  themeBtn.textContent = body.classList.contains('light') ? '☀' : '☾';
  if (trafficChart) {
    const color = getComputedStyle(body).getPropertyValue('--muted').trim();
    trafficChart.options.plugins.legend.labels.color = color;
    trafficChart.options.scales.x.ticks.color = color;
    trafficChart.options.scales.y.ticks.color = color;
    trafficChart.options.scales.x.grid.color = getComputedStyle(body).getPropertyValue('--border').trim();
    trafficChart.options.scales.y.grid.color = getComputedStyle(body).getPropertyValue('--border').trim();
    trafficChart.update();
  }
});

menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));

const pageNames = {
  overview: ['Overview', 'نظرة عامة'],
  devices: ['Devices', 'الأجهزة'],
  topology: ['Network Topology', 'مخطط الشبكة'],
  alerts: ['Faults & Alerts', 'الأعطال والتنبيهات'],
  analytics: ['Network Analytics', 'تحليلات الشبكة'],
  performance: ['System Performance', 'أداء الجهاز'],
  logs: ['Event Logs', 'سجل الأحداث'],
  settings: ['Settings', 'الإعدادات']
};

function openPage(page) {
  const isOverview = page === 'overview';
  document.getElementById('overviewPage').classList.toggle('hidden', !isOverview);
  document.getElementById('placeholderPage').classList.toggle('hidden', isOverview);
  const title = pageNames[page] || pageNames.overview;
  document.getElementById('pageTitle').textContent = title[currentLanguage === 'ar' ? 1 : 0];
  document.getElementById('placeholderTitle').textContent = title[currentLanguage === 'ar' ? 1 : 0];
  document.querySelectorAll('.nav-item[data-page]').forEach(button => {
    button.classList.toggle('active', button.dataset.page === page);
  });
  sidebar.classList.remove('open');
}

document.querySelectorAll('.nav-item[data-page]').forEach(button => {
  button.addEventListener('click', () => openPage(button.dataset.page));
});
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => openPage(button.dataset.open));
});
document.getElementById('notificationBtn').addEventListener('click', () => {
  showToast(currentLanguage === 'ar' ? 'لديك 3 تنبيهات تجريبية.' : 'You have 3 sample alerts.');
});

document.getElementById('trafficPeriod').addEventListener('change', event => {
  showToast(currentLanguage === 'ar' ? 'هذه بيانات توضيحية للفترة المحددة.' : 'Illustrative data for the selected period.');
});

function initChart() {
  const canvas = document.getElementById('trafficChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const styles = getComputedStyle(body);
  const muted = styles.getPropertyValue('--muted').trim();
  const border = styles.getPropertyValue('--border').trim();
  trafficChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'],
      datasets: [
        { label: 'Download', data: [3.2, 4.8, 4.1, 6.7, 5.9, 8.1, 7.4, 9.2, 8.4], borderColor: '#4f8df7', backgroundColor: 'rgba(79,141,247,.12)', fill: true, tension: .38, pointRadius: 0, pointHoverRadius: 4, borderWidth: 2 },
        { label: 'Upload', data: [1.1, 1.8, 1.5, 2.4, 2.0, 2.8, 2.2, 2.6, 2.1], borderColor: '#25c7d9', backgroundColor: 'rgba(37,199,217,.05)', fill: false, tension: .38, pointRadius: 0, pointHoverRadius: 4, borderWidth: 2 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#101827', padding: 10, titleFont: { size: 10 }, bodyFont: { size: 10 }, callbacks: { label: context => `${context.dataset.label}: ${context.parsed.y} Mbps` } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: muted, font: { size: 8 }, maxRotation: 0 }, reverse: false },
        y: { beginAtZero: true, grid: { color: border }, ticks: { color: muted, font: { size: 8 }, callback: value => `${value} Mbps`, maxTicksLimit: 5 } }
      }
    }
  });
}
initChart();

// These changing values are visual placeholders only. Replace them with /api/system
// readings from the Python backend when the monitoring engine is implemented.
setInterval(() => {
  const cpu = Math.max(12, Math.min(85, 34 + Math.round((Math.random() - .5) * 12)));
  const ram = Math.max(35, Math.min(88, 62 + Math.round((Math.random() - .5) * 6)));
  document.getElementById('cpuValue').textContent = `${cpu}%`;
  document.getElementById('cpuBar').style.width = `${cpu}%`;
  document.getElementById('ramValue').textContent = `${ram}%`;
  document.getElementById('ramBar').style.width = `${ram}%`;
}, 3500);
