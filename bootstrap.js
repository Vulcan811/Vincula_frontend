// Select real API or mock based on config
window.VINCULA = window.VINCULA || {};
window.VINCULA.api = (window.__CONFIG__ && window.__CONFIG__.USE_MOCK) ? window.__VINCULA_API_MOCK__ : window.__VINCULA_API__;
