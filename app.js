/**
 * PROVENANCE — Blockchain Fashion Authenticity Tracker
 * app.js — updated with correct ABI
 *
 * ⚠️  Replace CONTRACT_ADDRESS with your deployed Sepolia address
 */

// ────────────────────────────────────────────────────────────────
//  CONFIG — paste your Sepolia contract address below
// ────────────────────────────────────────────────────────────────
const CONTRACT_ADDRESS = "0x4967965351592c66167Dcd980d74B78b29aCB8a9"; // ← replace this

const CONTRACT_ABI = [
  {
    "inputs": [
      { "internalType": "string", "name": "_name",   "type": "string" },
      { "internalType": "string", "name": "_brand",  "type": "string" },
      { "internalType": "string", "name": "_origin", "type": "string" }
    ],
    "name": "addProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "uint256", "name": "id",       "type": "uint256" },
      { "indexed": false, "internalType": "address", "name": "newOwner", "type": "address" }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "uint256", "name": "id",    "type": "uint256" },
      { "indexed": false, "internalType": "string",  "name": "name",  "type": "string"  },
      { "indexed": false, "internalType": "address", "name": "owner", "type": "address" }
    ],
    "name": "ProductAdded",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_id",      "type": "uint256" },
      { "internalType": "address", "name": "newOwner", "type": "address" }
    ],
    "name": "transferProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_id", "type": "uint256" }],
    "name": "getProduct",
    "outputs": [
      { "internalType": "string",  "name": "", "type": "string"  },
      { "internalType": "string",  "name": "", "type": "string"  },
      { "internalType": "string",  "name": "", "type": "string"  },
      { "internalType": "address", "name": "", "type": "address" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "productCount",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "products",
    "outputs": [
      { "internalType": "uint256", "name": "id",     "type": "uint256" },
      { "internalType": "string",  "name": "name",   "type": "string"  },
      { "internalType": "string",  "name": "brand",  "type": "string"  },
      { "internalType": "string",  "name": "origin", "type": "string"  },
      { "internalType": "address", "name": "owner",  "type": "address" },
      { "internalType": "bool",    "name": "exists",  "type": "bool"   }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_id", "type": "uint256" }],
    "name": "verifyProduct",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// ────────────────────────────────────────────────────────────────
//  STATE
// ────────────────────────────────────────────────────────────────
let provider = null;
let signer   = null;
let contract = null;

// ────────────────────────────────────────────────────────────────
//  HELPERS
// ────────────────────────────────────────────────────────────────
function showToast(message, isError = false) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.className   = "show" + (isError ? " error" : "");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => (t.className = ""), 3500);
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  loading ? btn.classList.add("loading") : btn.classList.remove("loading");
  btn.disabled = loading;
}

function renderOutput(html) {
  const out = document.getElementById("output");
  const ph  = out.querySelector(".output-placeholder");
  if (ph) ph.remove();
  out.classList.add("has-content");
  out.innerHTML = html;
}

function outputRow(key, value) {
  return `<div class="output-row">
    <span class="output-key">${key}</span>
    <span class="output-val">${value}</span>
  </div>`;
}

function shortAddress(addr) {
  return addr.slice(0, 6) + "···" + addr.slice(-4);
}

function updateStats() {
  document.getElementById("statProducts").textContent =
    localStorage.getItem("pv_productCount") || "0";
  document.getElementById("statVerified").textContent =
    localStorage.getItem("pv_verifyCount") || "0";
}

function incrementStat(key, domId) {
  const count = parseInt(localStorage.getItem(key) || "0") + 1;
  localStorage.setItem(key, count);
  const el = document.getElementById(domId);
  if (el) el.textContent = count;
}

// ────────────────────────────────────────────────────────────────
//  CONNECT WALLET
// ────────────────────────────────────────────────────────────────
async function connect() {
  if (!window.ethereum) {
    alert("MetaMask not detected. Please install it.");
    return;
  }

  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer   = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    const address = await signer.getAddress();
    const network = await provider.getNetwork();
    const chainName = network.name === "unknown"
      ? `Chain ${network.chainId}`
      : network.name;

    // Update UI
    document.getElementById("connectBtn").textContent = `◆ ${shortAddress(address)}`;
    document.getElementById("connectBtn").classList.add("connected");
    document.getElementById("walletStatus").textContent = `Connected · ${address}`;
    document.getElementById("walletStatus").classList.add("connected");
    document.getElementById("networkLabel").textContent = chainName;
    document.getElementById("statNetwork").textContent  = chainName;

    showToast(`Wallet connected — ${shortAddress(address)}`);
    updateStats();

    // Fetch live product count from chain
    try {
      const count = await contract.productCount();
      document.getElementById("statProducts").textContent = count.toString();
    } catch (_) {}

    window.ethereum.on("accountsChanged", () => location.reload());
    window.ethereum.on("chainChanged",    () => location.reload());

  } catch (err) {
    console.error(err);
    alert("Error connecting wallet: " + (err.message || err));
  }} // ← this is the closing brace of connect()

// ────────────────────────────────────────────────────────────────
//  DISCONNECT WALLET
// ────────────────────────────────────────────────────────────────
async function disconnect() {
  provider = null;
  signer   = null;
  contract = null;

  document.getElementById("connectBtn").textContent = "◆ Connect Wallet";
  document.getElementById("connectBtn").classList.remove("connected");
  document.getElementById("walletStatus").textContent = "Connect your wallet to begin";
  document.getElementById("walletStatus").classList.remove("connected");
  document.getElementById("networkLabel").textContent = "— Network —";
  document.getElementById("statNetwork").textContent  = "—";

  showToast("Wallet disconnected.");
}

function handleWalletBtn() {
  if (signer) {
    disconnect();
  } else {
    connect();
  }
}

// ────────────────────────────────────────────────────────────────
//  ADD PRODUCT


// ────────────────────────────────────────────────────────────────
//  ADD PRODUCT
// ────────────────────────────────────────────────────────────────
async function addProduct() {
  if (!contract) { showToast("Connect your wallet first.", true); return; }

  const name   = document.getElementById("productName").value.trim();
  const brand  = document.getElementById("productBrand").value.trim();
  const origin = document.getElementById("productOrigin").value.trim();

  if (!name || !brand || !origin) {
    showToast("Please fill in all fields.", true);
    return;
  }

  setLoading("addBtn", true);

  try {
    renderOutput(outputRow("⏳ Status", "Sending transaction — confirm in MetaMask…"));

    const tx = await contract.addProduct(name, brand, origin);

    renderOutput(
      outputRow("📡 Status",  "Transaction submitted — awaiting confirmation…") +
      outputRow("🔗 Tx Hash", shortAddress(tx.hash))
    );

    const receipt = await tx.wait();

    incrementStat("pv_productCount", "statProducts");

    // Refresh live count from chain
    try {
      const count = await contract.productCount();
      document.getElementById("statProducts").textContent = count.toString();
    } catch (_) {}

    renderOutput(
      outputRow("✅ Status",   "Product registered successfully!") +
      outputRow("🧵 Name",     name) +
      outputRow("🏷️ Brand",    brand) +
      outputRow("🌍 Origin",   origin) +
      outputRow("🔗 Tx Hash",  shortAddress(receipt.hash)) +
      outputRow("📦 Block",    receipt.blockNumber.toString()) +
      outputRow("⛽ Gas Used", receipt.gasUsed.toString())
    );

    document.getElementById("productName").value   = "";
    document.getElementById("productBrand").value  = "";
    document.getElementById("productOrigin").value = "";

    showToast("Product registered on-chain!");

  } catch (err) {
    console.error(err);
    const msg = err.reason || err.message || "Transaction failed.";
    renderOutput(outputRow("❌ Error", msg));
    showToast("Transaction failed. See output.", true);
  } finally {
    setLoading("addBtn", false);
  }
}

// ────────────────────────────────────────────────────────────────
//  VERIFY PRODUCT
// ────────────────────────────────────────────────────────────────
async function verify() {
  if (!contract) { showToast("Connect your wallet first.", true); return; }

  const idVal = document.getElementById("productId").value.trim();
  if (idVal === "") { showToast("Enter a product ID.", true); return; }

  setLoading("verifyBtn", true);

  try {
    renderOutput(outputRow("⏳ Status", "Querying the blockchain…"));

    const isAuthentic = await contract.verifyProduct(BigInt(idVal));

    incrementStat("pv_verifyCount", "statVerified");

    const badge = isAuthentic
      ? `<span class="status-badge authentic"><span class="status-dot"></span> AUTHENTIC</span>`
      : `<span class="status-badge counterfeit"><span class="status-dot"></span> NOT REGISTERED</span>`;

    renderOutput(
      outputRow("🔍 Product ID",   idVal) +
      outputRow("🛡️ Authenticity", badge) +
      outputRow("📋 Verdict", isAuthentic
        ? "This item exists in the blockchain registry and is authentic."
        : "No record found. This item may be counterfeit or unregistered.")
    );

    showToast(isAuthentic ? "Verified — authentic!" : "Not found in registry.", !isAuthentic);

  } catch (err) {
    console.error(err);
    renderOutput(outputRow("❌ Error", err.reason || err.message || "Verification failed."));
    showToast("Verification failed.", true);
  } finally {
    setLoading("verifyBtn", false);
  }
}

// ────────────────────────────────────────────────────────────────
//  GET DETAILS  — uses getProduct(id) → (name, brand, origin, owner)
// ────────────────────────────────────────────────────────────────
async function getDetails() {
  if (!contract) { showToast("Connect your wallet first.", true); return; }

  const idVal = document.getElementById("productId").value.trim();
  if (idVal === "") { showToast("Enter a product ID.", true); return; }

  setLoading("detailsBtn", true);

  try {
    renderOutput(outputRow("⏳ Status", "Fetching provenance record…"));

    const [name, brand, origin, owner] = await contract.getProduct(BigInt(idVal));

    incrementStat("pv_verifyCount", "statVerified");

    renderOutput(
      outputRow("🆔 Product ID",    idVal) +
      outputRow("🧵 Name",          name) +
      outputRow("🏷️ Brand",         brand) +
      outputRow("🌍 Origin",        origin) +
      outputRow("👤 Owner",         owner) +
      outputRow("🛡️ Status",
        `<span class="status-badge authentic"><span class="status-dot"></span> AUTHENTIC — ON-CHAIN RECORD</span>`)
    );

    showToast("Provenance record retrieved.");

  } catch (err) {
    console.error(err);
    renderOutput(outputRow("❌ Error", err.reason || err.message || "Could not fetch details."));
    showToast("Could not retrieve details. Check the ID.", true);
  } finally {
    setLoading("detailsBtn", false);
  }
}

// ────────────────────────────────────────────────────────────────
//  INIT
// ────────────────────────────────────────────────────────────────
(function init() {
  updateStats();
  if (window.ethereum) {
    window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
      if (accounts.length > 0) connect();
    });
  }
})();
