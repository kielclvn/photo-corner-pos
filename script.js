let strip = null;
let addOn = null;
let kc = false;
let currentTotal = 0;
let currentCombo = null;

const stripPrices = {
  "4P-Photopaper": 35,
  "4P-Vellum": 30,
  "6P-Photopaper": 45,
  "6P-Vellum": 40,
  "4V-Vellum": 30,
  "6V-Vellum": 40
};

const stripCosts = {
  "4P-Photopaper": 5.78,
  "4P-Vellum": 5.00,
  "6P-Photopaper": 5.78,
  "6P-Vellum": 5.00,
  "4V-Vellum": 5.00,
  "6V-Vellum": 5.00
};

const addOnPrices = {
  "RAW": { "4P": 10, "6P": 15 },
  "TEMP": { "4P": 15, "6P": 20 },
  "BOTH": { "4P": 25, "6P": 35 }
};

const kcPrice = 55;
const kcCost = 0;
const addOnCost = 0;

function calculateExtraHeadCharge(strip, extraHeads) {
  let charge = 0;
  if (strip.startsWith("4")) {
    const excess = extraHeads - 2;
    if (excess > 0) charge = excess * 5;
  } else if (strip.startsWith("6")) {
    const excess = extraHeads - 3;
    if (excess > 0) charge = excess * 5;
  }
  return charge;
}

const combos = {
  "RS": { strip: "4V", addOn: "RAW", kc: false, price: 36 },
  "LS": { strip: "6V", addOn: "RAW", kc: false, price: 50 },
  "JS": { strip: "4P", addOn: "TEMP", kc: false, price: 45 },
  "MS": { strip: "6P", addOn: "TEMP", kc: false, price: 59 },
  "GS": { strip: "4P", addOn: "BOTH", kc: false, price: 54 },
  "TS": { strip: "6P", addOn: "BOTH", kc: false, price: 72 },
  "BS": { strip: "4P", addOn: null, kc: true, price: 81 },
  "MM": { strip: "4P", addOn: "BOTH", kc: true, price: 104 }
};

function selectStrip(code) {
  strip = code;
  updateTotal();
}

function selectAddOn(code) {
  addOn = code;
  updateTotal();
}

function toggleKC() {
  kc = !kc;
  document.querySelector("button[onclick='toggleKC()']").classList.toggle("active");
  updateTotal();
}

function getMaterialFromStrip(code) {
  if (code === "4P" || code === "6P") return "Photopaper";
  if (code === "4V" || code === "6V") return "Vellum";
  return "Vellum";
}

function detectCombo() {
  for (let code in combos) {
    const combo = combos[code];
    if (
      strip === combo.strip &&
      addOn === combo.addOn &&
      kc === combo.kc
    ) {
      return { code, price: combo.price };
    }
  }
  return null;
}

function calculateCost(extra) {
  let cost = 0;
  const material = getMaterialFromStrip(strip);
  const key = `${strip}-${material}`;
  if (key in stripCosts) cost += stripCosts[key];
  if (addOn) cost += addOnCost;
  if (kc) cost += kcCost;
  cost += extra; // Use dropdown value directly
  return cost;
}

function getAddOnBase(strip) {
  if (strip === "4P" || strip === "4V") return "4P";
  if (strip === "6P" || strip === "6V") return "6P";
  return null;
}

function updateTotal() {
  const extra = parseInt(document.getElementById("extraHeads").value) || 0;
  currentCombo = null;
  let total = 0;

  const comboMatch = detectCombo();
  if (comboMatch) {
    total = comboMatch.price + extra;
    currentCombo = comboMatch.code;
    currentTotal = total;
    document.getElementById("totalDisplay").innerText = `Total: ₱${total.toFixed(2)} (Combo: ${currentCombo})`;
  } else {
    const material = getMaterialFromStrip(strip);
    const key = `${strip}-${material}`;
    if (strip && key in stripPrices) total += stripPrices[key];

    const base = getAddOnBase(strip);
    if (addOn && base && addOnPrices[addOn][base]) {
      total += addOnPrices[addOn][base];
    }

    if (kc) total += kcPrice;
    total += extra;
    currentTotal = total;
    document.getElementById("totalDisplay").innerText = `Total: ₱${total.toFixed(2)}`;
  }

  generateReceipt();
}

function validateForm() {
  let isValid = true;

  const buyerInput = document.getElementById("buyerName");
  const sectionInput = document.getElementById("buyerSection");
  const officerInput = document.getElementById("officerName");
  const extraHeadsSelect = document.getElementById("extraHeads");

  [buyerInput, sectionInput, officerInput, extraHeadsSelect].forEach(el => el.classList.remove("error"));

  if (buyerInput.value.trim() === "") {
    buyerInput.classList.add("error");
    isValid = false;
  }
  if (sectionInput.value.trim() === "") {
    sectionInput.classList.add("error");
    isValid = false;
  }
  if (officerInput.value.trim() === "") {
    officerInput.classList.add("error");
    isValid = false;
  }
  if (!strip) {
    alert("❌ Please select a Strip type.");
    isValid = false;
  }
  if (currentTotal <= 0) {
    alert("❌ Total price must be greater than ₱0.");
    isValid = false;
  }

  return isValid;
}

function submitOrder() {
  const buyer = document.getElementById("buyerName").value.trim();
  const section = document.getElementById("buyerSection").value.trim();
  const officer = document.getElementById("officerName").value.trim();
  const material = getMaterialFromStrip(strip);
  const extra = parseInt(document.getElementById("extraHeads").value) || 0;
  const timestamp = new Date().toLocaleTimeString("en-PH", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Manila"
});
  const dateOnly = new Date().toLocaleDateString("en-PH");
  const cost = calculateCost(extra);
  const profit = currentTotal - cost;
  const cleanProfit = (profit >= 0 ? profit : 0).toFixed(2);

  if (!validateForm()) return;

  const data = {
    buyer,
    section,
    timestamp,
    dateOnly,
    officer,
    strip,
    material,
    addOn,
    kc,
    extraHeads: extra,
    total: currentTotal.toFixed(2),
    cost: cost.toFixed(2),
    profit: profit.toFixed(2),
    cleanProfit,
    combo: currentCombo || "Custom"
  };

  console.log("Submitting:", data);
  fetch("https://script.google.com/macros/s/AKfycbytFRg0sME6ahsaFsJuF_vRJrlxr8oQOS6jq9f0qqm4EKxcpNZ2z_vqVChIct5hCWmp/exec", {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  document.getElementById("submitStatus").innerText = "✅ Order submitted!";
  setTimeout(() => {
    document.getElementById("submitStatus").innerText = "";
  }, 3000);
}

function resetForm() {
  strip = null;
  addOn = null;
  kc = false;
  currentTotal = 0;
  currentCombo = null;

  document.getElementById("buyerName").value = "";
  document.getElementById("buyerSection").value = "";
  document.getElementById("officerName").value = "";
  document.getElementById("extraHeads").value = "0";
  document.getElementById("totalDisplay").innerText = "Total: ₱0.00";
  document.getElementById("receiptPreview").innerText = "";
  document.querySelectorAll(".error").forEach(el => el.classList.remove("error"));
}

function generateReceipt() {
  const extra = parseInt(document.getElementById("extraHeads").value) || 0;
  const officer = document.getElementById("officerName").value.trim();
  const material = getMaterialFromStrip(strip);
  const cost = calculateCost(extra);
  const profit = currentTotal - cost;
  const materialCost = stripCosts[`${strip}-${material}`]?.toFixed(2) || "0.00";
  const buyer = document.getElementById("buyerName").value.trim();
  const section = document.getElementById("buyerSection").value.trim();

  const receipt = `
Buyer: ${buyer || "-"}
Section: ${section || "-"}
Officer: ${officer || "-"}
Strip: ${strip || "-"}
Material: ${material || "-"} (₱${materialCost})
Add-on: ${addOn || "-"}
Keychain: ${kc ? "Yes" : "No"}
Extra Heads: ₱${extra.toFixed(2)}
Combo: ${currentCombo || "Custom"}

Total Price: ₱${currentTotal.toFixed(2)}
Estimated Cost: ₱${cost.toFixed(2)}
Estimated Profit: ₱${profit.toFixed(2)}
  `;

  document.getElementById("receiptPreview").innerText = receipt;
}