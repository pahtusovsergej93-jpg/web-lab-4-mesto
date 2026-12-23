import portrait from "../../images/avatar.jpg";

const user = { _id: "me", name: "Алексей Миронов", about: "Фотограф", avatar: portrait };
const names = ["Байкал", "Камчатка", "Карелия", "Алтай", "Курилы", "Кавказ"];
const cards = names.map((name, index) => makeCard({
  name, link: new URL(`../../images/view${index}.svg`, import.meta.url).href,
}));

function makeCard(data) {
  return { ...data, _id: crypto.randomUUID(), owner: user,
    createdAt: new Date().toISOString(), likes: [] };
}

export async function getCardList() { return cards; }
export async function getUserInfo() { return user; }
export async function setUserInfo(values) { return Object.assign(user, values); }
export async function setUserAvatar(avatar) { return setUserInfo({ avatar }); }
export async function addCard(values) {
  const card = makeCard(values);
  cards.unshift(card);
  return card;
}
export async function changeLikeCardStatus(id, liked) {
  const card = cards.find(item => item._id === id);
  card.likes = liked ? [] : [user];
  return card;
}
export async function deleteCardFromServer(id) {
  const index = cards.findIndex(item => item._id === id);
  if (index >= 0) cards.splice(index, 1);
}
