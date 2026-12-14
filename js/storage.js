// storage.js — localStorage persistence + JSON export/import.
// All user data stays in the browser; nothing is sent anywhere.
(function (global) {
  'use strict';

  var PREFIX = 'personal-workbench:';
  var KEYS = ['profile', 'diary', 'topics', 'todos', 'events', 'leisure', 'briefings', 'monitors'];

  function load(key, fallback) {
    try {
      var raw = global.localStorage.getItem(PREFIX + key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      global.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) { /* storage full / unavailable: keep app usable */ }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function exportAll() {
    var data = { app: 'personal-workbench', version: 1, exportedAt: new Date().toISOString() };
    KEYS.forEach(function (k) { data[k] = load(k, null); });
    return data;
  }

  function importAll(data) {
    if (!data || data.app !== 'personal-workbench') {
      throw new Error('不是 personal-workbench 的导出文件');
    }
    KEYS.forEach(function (k) {
      if (data[k] != null) save(k, data[k]);
    });
  }

  function downloadExport() {
    var blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'personal-workbench-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  global.PW = global.PW || {};
  global.PW.storage = {
    load: load, save: save, uid: uid,
    exportAll: exportAll, importAll: importAll, downloadExport: downloadExport,
    KEYS: KEYS
  };
})(window);
