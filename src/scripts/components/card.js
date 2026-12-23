export function likeCard(element, likes, userId) {
  const button = element.querySelector(".card__like-button");
  const active = likes.some(user => user._id === userId);
  button.classList.toggle("card__like-button_is-active", active);
  button.setAttribute("aria-pressed", String(active));
  element.querySelector(".card__like-count").textContent = likes.length;
}

export function createCardElement(data, userId, { onPreviewPicture, onLikeIcon, onDeleteCard, onInfo }) {
  const element = document.getElementById("card-template").content.firstElementChild.cloneNode(true);
  const image = element.querySelector(".card__image");
  const likeButton = element.querySelector(".card__like-button");
  const deleteButton = element.querySelector(".card__control-button_type_delete");
  const infoButton = element.querySelector(".card__control-button_type_info");
  image.src = data.link;
  image.alt = data.name;
  element.querySelector(".card__title").textContent = data.name;
  image.addEventListener("click", () => onPreviewPicture(data));
  infoButton.addEventListener("click", () => onInfo(data._id));
  likeCard(element, data.likes, userId);

  likeButton.addEventListener("click", () => {
    const isLiked = likeButton.getAttribute("aria-pressed") === "true";
    onLikeIcon(data._id, isLiked, element, userId);
  });

  if (data.owner._id !== userId) {
    deleteButton.remove();
  } else {
    deleteButton.addEventListener("click", () => onDeleteCard(data._id, element));
  }
  return element;
}

export function deleteCard(element) {
  element.remove();
}
