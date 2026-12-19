// Owner's WhatsApp number: country code + number, no plus, no spaces
const OWNER_NUMBER = "919960302198";
const HOTEL_NAME = "Hotel Ganesh";

const MENU = {
  "Starters": [
    { name: "Kothimbir Vadi", desc: "Crispy coriander fritters", price: 120 },
    { name: "Sabudana Vada", desc: "Served with peanut chutney", price: 100 },
    { name: "Misal Pav", desc: "Spicy sprouts curry with pav", price: 110 },
    { name: "Batata Vada", desc: "Mumbai style, with green chutney", price: 80 }
  ],
  "Sabzi": [
    { name: "Pithla", desc: "Gram flour curry, village style", price: 130 },
    { name: "Zunka", desc: "Dry gram flour with onion and chilli", price: 130 },
    { name: "Bharli Vangi", desc: "Stuffed brinjal in goda masala", price: 170 },
    { name: "Matki Usal", desc: "Sprouted moth beans curry", price: 140 },
    { name: "Paneer Masala", desc: "Rich and creamy", price: 190 }
  ],
  "Roti and Rice": [
    { name: "Bhakri", desc: "Jowar or bajra", price: 30 },
    { name: "Chapati", desc: "Soft and fresh", price: 20 },
    { name: "Butter Naan", desc: "Tandoor baked", price: 50 },
    { name: "Steamed Rice", desc: "Plain basmati", price: 80 },
    { name: "Masale Bhat", desc: "Maharashtrian spiced rice", price: 140 }
  ],
  "Drinks": [
    { name: "Sol Kadhi", desc: "Kokum and coconut cooler", price: 60 },
    { name: "Masala Taak", desc: "Spiced buttermilk", price: 40 },
    { name: "Fresh Lime Soda", desc: "Sweet or salted", price: 60 },
    { name: "Masala Chai", desc: "Hot and strong", price: 25 }
  ]
};

const params = new URLSearchParams(window.location.search);
const tableNo = params.get("table") || "1";
document.getElementById("tableLabel").textContent = "Table " + tableNo;

const cart = {}; // item name -> {price, qty}
const tabsEl = document.getElementById("tabs");
const menuEl = document.getElementById("menu");
let activeCategory = Object.keys(MENU)[0];

function renderTabs() {
  tabsEl.innerHTML = "";
  Object.keys(MENU).forEach(cat => {
    const b = document.createElement("button");
    b.textContent = cat;
    if (cat === activeCategory) b.classList.add("active");
    b.onclick = () => { activeCategory = cat; renderTabs(); renderMenu(); };
    tabsEl.appendChild(b);
  });
}

function renderMenu() {
  menuEl.innerHTML = "";
  MENU[activeCategory].forEach(item => {
    const qty = cart[item.name] ? cart[item.name].qty : 0;
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
      <div>
        <h3>${item.name}</h3>
        <div class="desc">${item.desc}</div>
        <div class="price">₹${item.price}</div>
      </div>
      <div class="qty">
        <button data-act="minus">-</button>
        <span>${qty}</span>
        <button data-act="plus">+</button>
      </div>`;
    div.querySelector('[data-act="minus"]').onclick = () => change(item, -1);
    div.querySelector('[data-act="plus"]').onclick = () => change(item, 1);
    menuEl.appendChild(div);
  });
}

function change(item, delta) {
  const current = cart[item.name] ? cart[item.name].qty : 0;
  const next = Math.max(0, current + delta);
  if (next === 0) delete cart[item.name];
  else cart[item.name] = { price: item.price, qty: next };
  renderMenu();
  updateTotal();
}

function updateTotal() {
  let total = 0;
  Object.values(cart).forEach(i => total += i.price * i.qty);
  document.getElementById("total").textContent = "Total: ₹" + total;
  document.getElementById("orderBtn").disabled = total === 0;
}

document.getElementById("orderBtn").onclick = () => {
  let total = 0;
  let lines = [];
  Object.entries(cart).forEach(([name, i]) => {
    lines.push(`${i.qty} x ${name} - ₹${i.price * i.qty}`);
    total += i.price * i.qty;
  });
  const notes = document.getElementById("notes").value.trim();
  let msg = `*New Order - ${HOTEL_NAME}*\n*Table: ${tableNo}*\n\n` + lines.join("\n") + `\n\n*Total: ₹${total}*`;
  if (notes) msg += `\n\nNote: ${notes}`;
  const url = `https://wa.me/${OWNER_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
};

renderTabs();
renderMenu();
