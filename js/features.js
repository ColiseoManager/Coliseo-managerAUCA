// Alcance del frontend. No reemplaza los permisos ni las políticas del servidor.
// Cocina/Barra y QR requieren migraciones y pruebas propias antes de habilitarse.
(() => {
  const flags = Object.freeze({ preparation: false, qr: false, mixedPayments: false });
  window.ColiseoFeatures = Object.freeze({
    enabled: (name) => flags[name] === true,
    require(name) {
      if (flags[name] === true) return true;
      alert("Esta función estará disponible próximamente.");
      return false;
    },
  });
  document.addEventListener("DOMContentLoaded", () => {
    for (const node of document.querySelectorAll("[data-feature]"))
      node.hidden = flags[node.dataset.feature] !== true;
  });
})();
