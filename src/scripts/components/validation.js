function disableSubmitButton(button, settings) {
  button.disabled = true;
  button.classList.add(settings.inactiveButtonClass);
}

function enableSubmitButton(button, settings) {
  button.disabled = false;
  button.classList.remove(settings.inactiveButtonClass);
}

function hasInvalidInput(inputs) {
  return inputs.some(input => !input.validity.valid);
}

function toggleButtonState(inputs, button, settings) {
  if (hasInvalidInput(inputs)) {
    disableSubmitButton(button, settings);
  } else {
    enableSubmitButton(button, settings);
  }
}

function showInputError(form, input, errorMessage, settings) {
  const error = form.querySelector("#" + input.id + "-error");
  error.textContent = errorMessage;
  error.classList.add(settings.errorClass);
  input.classList.add(settings.inputErrorClass);
  input.setAttribute("aria-invalid", "true");
}

function hideInputError(form, input, settings) {
  const error = form.querySelector("#" + input.id + "-error");
  error.textContent = "";
  error.classList.remove(settings.errorClass);
  input.classList.remove(settings.inputErrorClass);
  input.setAttribute("aria-invalid", "false");
}

// Снимаем старую ошибку перед чтением validity.valid.
function checkInputValidity(form, input, settings) {
  input.setCustomValidity(input.validity.patternMismatch ? input.dataset.errorMessage || "" : "");
  if (input.validity.valid) {
    hideInputError(form, input, settings);
  } else {
    showInputError(form, input, input.validationMessage, settings);
  }
}

function setEventListeners(form, settings) {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  const button = form.querySelector(settings.submitButtonSelector);
  toggleButtonState(inputs, button, settings);
  inputs.forEach(input => {
    input.addEventListener("input", () => {
      checkInputValidity(form, input, settings);
      toggleButtonState(inputs, button, settings);
    });
  });
}

// После открытия формы ждём первого ввода.
export function clearValidation(form, settings) {
  form.querySelectorAll(settings.inputSelector).forEach(input => {
    input.setCustomValidity("");
    hideInputError(form, input, settings);
  });
  disableSubmitButton(form.querySelector(settings.submitButtonSelector), settings);
}

export function enableValidation(settings) {
  document.querySelectorAll(settings.formSelector).forEach(form => {
    setEventListeners(form, settings);
  });
}
