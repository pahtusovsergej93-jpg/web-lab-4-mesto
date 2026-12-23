import { initTheme } from "./components/themeSwitcher.js";
import * as api from "./components/localData.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import { createCardElement, likeCard, deleteCard } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const colorInput = document.querySelector("#theme-color");
const themeButton = document.querySelector(".theme-switch");
const saveColor = initTheme(themeButton, colorInput);

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const infoPopup = document.querySelector(".popup_type_info");
const infoTitle = infoPopup.querySelector(".popup__title");
const infoRows = infoPopup.querySelector(".popup__info");
const likesTitle = infoPopup.querySelector(".popup__text");
const likesList = infoPopup.querySelector(".popup__list");
const infoRowTemplate = document.getElementById("popup-info-definition-template");
const userBadgeTemplate = document.getElementById("popup-info-user-preview-template");

function handleLike(cardId, isLiked, element, userId) {
  api.changeLikeCardStatus(cardId, isLiked)
    .then(({ likes }) => likeCard(element, likes, userId))
    .catch(console.error);
}

function handleDelete(cardId, element) {
  api.deleteCardFromServer(cardId)
    .then(() => deleteCard(element))
    .catch(console.error);
}

function showInfo(cardId) {
  api.getCardList()
    .then(cards => {
      const card = cards.find(item => item._id === cardId);
      if (!card) throw new Error("Карточка больше недоступна");
      renderCardInfo(card);
      openModalWindow(infoPopup);
    })
    .catch(console.error);
}

function renderCardInfo(card) {
  const date = new Date(card.createdAt).toLocaleDateString("ru-RU", {
    day: "numeric", month: "long", year: "numeric",
  });
  const rows = [
    ["Описание:", card.name],
    ["Дата создания:", date],
    ["Владелец:", card.owner.name],
    ["Количество лайков:", card.likes.length],
  ];
  infoTitle.textContent = "Информация о карточке";
  infoRows.replaceChildren(...rows.map(([term, value]) => {
    const row = infoRowTemplate.content.cloneNode(true);
    row.querySelector("dt").textContent = term;
    row.querySelector("dd").textContent = value;
    return row;
  }));
  likesTitle.textContent = "Лайкнули:";
  likesList.replaceChildren(...card.likes.map(user => {
    const item = userBadgeTemplate.content.firstElementChild.cloneNode(true);
    item.textContent = user.name;
    return item;
  }));
}

function renderProfile(user) {
  profileTitle.textContent = user.name;
  profileDescription.textContent = user.about;
  profileAvatar.style.backgroundImage = "url(" + JSON.stringify(user.avatar) + ")";
}

function connectForm(popup, trigger, prepare, save, apply, pendingText) {
  const form = popup.querySelector("form");
  const button = form.querySelector(".popup__button");
  const initialButtonText = button.textContent;
  trigger.addEventListener("click", () => {
    form.reset();
    prepare?.();
    clearValidation(form, validationSettings);
    openModalWindow(popup);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (button.disabled) return;
    button.textContent = pendingText;
    save().then(result => {
      apply(result);
      closeModalWindow(popup);
      form.reset();
      clearValidation(form, validationSettings);
    }).catch(console.error).finally(() => {
      button.textContent = initialButtonText;
    });
  });
}

document.querySelectorAll(".popup").forEach(setCloseModalWindowEventListeners);
enableValidation(validationSettings);

Promise.all([api.getCardList(), api.getUserInfo()]).then(([cards, user]) => {
  function makeCard(data) {
    return createCardElement(data, user._id, {
      onPreviewPicture: handlePreviewPicture,
      onLikeIcon: handleLike,
      onDeleteCard: handleDelete,
      onInfo: showInfo,
    });
  }
  renderProfile(user);
  placesWrap.replaceChildren(...cards.map(makeCard));
  connectForm(profileFormModalWindow, openProfileFormButton, () => {
    profileTitleInput.value = profileTitle.textContent;
    profileDescriptionInput.value = profileDescription.textContent;
  }, () => api.setUserInfo({
    name: profileTitleInput.value, about: profileDescriptionInput.value,
  }), user => {
    renderProfile(user);
    saveColor(colorInput.value);
  }, "Сохранение...");
  connectForm(avatarFormModalWindow, profileAvatar, null,
    () => api.setUserAvatar(avatarInput.value), renderProfile, "Сохранение...");
  connectForm(cardFormModalWindow, openCardFormButton, null,
    () => api.addCard({ name: cardNameInput.value, link: cardLinkInput.value }),
    card => placesWrap.prepend(makeCard(card)), "Создание...");
}).catch(console.error);
