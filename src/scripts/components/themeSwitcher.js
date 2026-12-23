// Режим и акцент запоминаются независимо друг от друга.
export function initTheme(button, field) {
  const root = document.documentElement;
  function setMode(mode) {
    const light = mode === "light";
    root.dataset.theme = mode;
    button.textContent = light ? "Тёмная тема" : "Светлая тема";
    button.setAttribute("aria-pressed", String(light));
    localStorage.setItem("mesto.mode", mode);
  }

  function saveColor(color) {
    root.style.setProperty("--accent", color);
    field.defaultValue = color;
    localStorage.setItem("mesto.color", color);
  }

  // Повторно используем шаблон из разметки.
  const stored = localStorage.getItem("mesto.color") || "";
  const pattern = new RegExp(field.pattern);
  saveColor(pattern.test(stored) ? stored : "#2f70ac");
  setMode(localStorage.getItem("mesto.mode") || "dark");
  button.addEventListener("click", () => {
    setMode(root.dataset.theme === "light" ? "dark" : "light");
  });
  return saveColor;
}
