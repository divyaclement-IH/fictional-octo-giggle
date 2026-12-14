// Browser storage for the game, its undo history, and photos (kept apart so history stays small).
(function (root) {
  'use strict';

  const GAME_KEY = 'we-game';
  const PHOTO_PREFIX = 'we-photo-';
  const cache = {};

  function load() {
    try {
      const raw = localStorage.getItem(GAME_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function save(state, history) {
    try {
      localStorage.setItem(GAME_KEY, JSON.stringify({ state: state, history: history }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getPhoto(id) {
    if (!(id in cache)) cache[id] = localStorage.getItem(PHOTO_PREFIX + id);
    return cache[id];
  }

  function setPhoto(id, dataUrl) {
    try {
      localStorage.setItem(PHOTO_PREFIX + id, dataUrl);
      cache[id] = dataUrl;
      return true;
    } catch (e) {
      return false;
    }
  }

  function deletePhoto(id) {
    localStorage.removeItem(PHOTO_PREFIX + id);
    delete cache[id];
  }

  function clearAll() {
    Object.keys(localStorage)
      .filter(k => k === GAME_KEY || k.indexOf(PHOTO_PREFIX) === 0)
      .forEach(k => localStorage.removeItem(k));
    Object.keys(cache).forEach(k => delete cache[k]);
  }

  function decode(file) {
    if (root.createImageBitmap) {
      return createImageBitmap(file).catch(() => decodeWithImg(file));
    }
    return decodeWithImg(file);
  }

  function decodeWithImg(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  function resizeImage(file, maxSide = 800, quality = 0.8) {
    return decode(file).then(img => {
      const w = img.width, h = img.height;
      if (!w || !h) throw new Error('unreadable');
      const scale = Math.min(1, maxSide / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', quality);
    });
  }

  root.WEStore = { load, save, getPhoto, setPhoto, deletePhoto, clearAll, resizeImage };
})(typeof globalThis !== 'undefined' ? globalThis : this);
