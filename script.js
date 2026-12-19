const OWNER_NUMBER = "919960302198";
const HOTEL_NAME = "Hotel Nisarg";

// items: [Marathi name, English name, price in ₹]
const MENU = [
  { cat: "भाजी", en: "Sabzi", veg: true, items: [
    ["शेवभाजी", "Shev Bhaji", 100], ["दाल तडका", "Dal Tadka", 110], ["दाल फ्राय", "Dal Fry", 90],
    ["सोयाबीन", "Soyabean", 100], ["ग्रीन पीस", "Green Peas", 140], ["मिक्स व्हेज", "Mix Veg", 140],
    ["व्हेज कोल्हापुरी", "Veg Kolhapuri", 140], ["पनीर मसाला", "Paneer Masala", 150],
    ["काजू करी", "Kaju Curry", 160], ["काजू मसाला", "Kaju Masala", 160], ["आलू मटर", "Aloo Matar", 150],
    ["मटर पनीर", "Matar Paneer", 160], ["बटर पनीर", "Butter Paneer", 160],
    ["काजू पनीर मिक्स व्हेज", "Kaju Paneer Mix Veg", 160], ["बैगन मसाला", "Baingan Masala", 90],
    ["पनीर टिक्का मसाला", "Paneer Tikka Masala", 180], ["पालक पनीर मसाला", "Palak Paneer Masala", 160]
  ]},
  { cat: "रोटी", en: "Breads", veg: true, items: [
    ["रोटी", "Roti", 15], ["बटर रोटी", "Butter Roti", 20], ["बटर नान", "Butter Naan", 40],
    ["गारलीक नान", "Garlic Naan", 60], ["भाकरी", "Bhakri", 20]
  ]},
  { cat: "राईस", en: "Rice", veg: true, items: [
    ["फुल जिरा राईस", "Full Jeera Rice", 100], ["हाफ जिरा राईस", "Half Jeera Rice", 60],
    ["मसाला राईस फुल", "Full Masala Rice", 140], ["हाफ मसाला राईस", "Half Masala Rice", 70],
    ["फुल साधा राईस", "Full Plain Rice", 80], ["हाफ साधा राईस", "Half Plain Rice", 50]
  ]},
  { cat: "स्नॅक", en: "Snacks", veg: true, items: [
    ["मसाला पापड", "Masala Papad", 30], ["फ्राय पापड", "Fry Papad", 20], ["रोस्ट पापड", "Roast Papad", 20]
  ]},
  { cat: "मच्छी", en: "Fish", veg: false, items: [
    ["स्पेशल मच्छी थाळी", "Special Fish Thali", 200], ["कडक मच्छी थाळी", "Kadak Fish Thali", 200],
    ["मसाला मच्छी थाळी", "Masala Fish Thali", 200], ["कडक मच्छी फ्राय", "Kadak Fish Fry", 140],
    ["फ्राय मसाला मच्छी", "Fry Masala Fish", 140], ["पिवळा मच्छी फ्राय", "Pivla Fish Fry", 140]
  ]},
  { cat: "मटण", en: "Mutton", veg: false, items: [
    ["स्पेशल मटण थाळी", "Special Mutton Thali", 360], ["मटण थाळी", "Mutton Thali", 290],
    ["मटण फ्राय थाळी", "Mutton Fry Thali", 240], ["मटण फ्राय", "Mutton Fry", 170], ["मटण उक्कड", "Mutton Ukkad", 160]
  ]},
  { cat: "बॉईल", en: "Egg", veg: false, items: [
    ["अंडा करी थाळी", "Egg Curry Thali", 140], ["अंडा मसाला थाळी", "Egg Masala Thali", 160],
    ["अंडा बॉईल फ्राय", "Egg Boil Fry", 20], ["अंडा रोस्ट बॉईल", "Egg Roast Boil", 20], ["साधा बॉईल", "Plain Boiled Egg", 15]
  ]}
];

const $ = id => document.getElementById(id);
const tableNo = new URLSearchParams(location.search).get("table") || "1";
$("tableLabel").textContent = $("sheetTable").textContent = "Table " + tableNo;

const INDEX = {};
MENU.forEach(c => c.items.forEach(([mr, en, price]) => INDEX[en] = { mr, en, price }));
const cart = {}; // English name -> {mr, en, price, qty}

let active = 0, query = "", vegOnly = false;

function renderTabs() {
  $("tabs").innerHTML = "";
  MENU.forEach((c, i) => {
    if (vegOnly && !c.veg) return;
    const b = document.createElement("button");
    b.textContent = c.cat + " · " + c.en;
    if (i === active && !query) b.className = "active";
    b.onclick = () => { active = i; query = ""; $("search").value = ""; renderTabs(); renderMenu(); };
    $("tabs").appendChild(b);
  });
}

function qtyHtml(en) {
  const q = cart[en] ? cart[en].qty : 0;
  return q
    ? `<div class="qty"><button data-en="${en}" data-d="-1">−</button><span>${q}</span><button data-en="${en}" data-d="1">+</button></div>`
    : `<button class="add" data-en="${en}" data-d="1">ADD</button>`;
}

function renderMenu() {
  let html = "";
  MENU.forEach((c, i) => {
    
    if ((!query && i !== active) || (vegOnly && !c.veg)) return;
    c.items.forEach(([mr, en, price]) => {
      if (query && !(mr + " " + en).toLowerCase().includes(query)) return;
      html += `<div class="item"><div class="name"><span class="dot ${c.veg ? "veg" : "nonveg"}"></span><div><h3>${mr}</h3><small>${en}</small><div class="price">₹${price}</div></div></div>${qtyHtml(en)}</div>`;
    });
  });
  $("menu").innerHTML = html || `<p class="empty">No dishes found</p>`;
}

function totals() {
  const l = Object.values(cart);
  return { count: l.reduce((s, i) => s + i.qty, 0), sum: l.reduce((s, i) => s + i.qty * i.price, 0) };
}

function renderCart() {
  const { count, sum } = totals();
  $("cartBar").hidden = count === 0;
  $("cartCount").textContent = count + (count === 1 ? " item" : " items");
  $("cartTotal").textContent = "₹" + sum;
  $("sheetTotal").textContent = "₹" + sum;
  $("cartList").innerHTML = Object.values(cart).map(i =>
    `<div class="row"><div><strong>${i.mr}</strong><br><small>${i.en} · ₹${i.price}</small></div>${qtyHtml(i.en)}</div>`).join("");
  if (!count) closeSheet();
}

function change(en, d) {
  const q = Math.max(0, (cart[en] ? cart[en].qty : 0) + d);
  if (q) cart[en] = { ...INDEX[en], qty: q }; else delete cart[en];
  renderMenu();
  renderCart();
}

function openSheet() { $("sheet").hidden = false; $("sheetBg").hidden = false; }
function closeSheet() { $("sheet").hidden = true; $("sheetBg").hidden = true; }

document.addEventListener("click", e => {
  const b = e.target.closest("[data-en]");
  if (b) change(b.dataset.en, +b.dataset.d);
});
$("search").oninput = e => { query = e.target.value.trim().toLowerCase(); renderTabs(); renderMenu(); };
$("vegOnly").onchange = e => {
  vegOnly = e.target.checked;
  if (vegOnly && !MENU[active].veg) active = MENU.findIndex(c => c.veg);
  renderTabs();
  renderMenu();
};
$("viewBtn").onclick = openSheet;
$("closeBtn").onclick = closeSheet;
$("sheetBg").onclick = closeSheet;

$("sendBtn").onclick = () => {
  const lines = Object.values(cart).map(i => `${i.qty} x ${i.mr} (${i.en}) - ₹${i.qty * i.price}`);
  const notes = $("notes").value.trim();
  let msg = `*New Order - ${HOTEL_NAME}*\n*Table: ${tableNo}*\n\n` + lines.join("\n") + `\n\n*Total: ₹${totals().sum}*`;
  if (notes) msg += `\n\nNote: ${notes}`;
  window.open(`https://wa.me/${OWNER_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
};

renderTabs();
renderMenu();
renderCart();
