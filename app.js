// हॉटेल मराठा — मुख्य ॲप्लिकेशन लॉजिक (मेन्यू, कार्ट, WhatsApp ऑर्डर व मॅनेजर डॅशबोर्ड)
(function () {
  "use strict";

  const STORAGE_KEYS = {
    CART: "hm_cart_v1",
    TABLE: "hm_selected_table_v1",
    ORDERS: "hm_orders_v1",
    MENU_OVERRIDES: "hm_menu_overrides_v1",
    INITIALIZED: "hm_initialized_v1",
    ORDER_SEQ: "hm_order_seq_v1"
  };

  const state = {
    activeView: "customer",
    activeCategory: "all",
    dietFilter: "all",
    searchQuery: "",
    selectedVariants: {},
    selectedSpice: "मध्यम",
    selectedTable: "",
    cart: [],
    orders: [],
    menuOverrides: {},
    kotFilter: "all",
    activeSubtab: "kot",
    lastGeneratedOrder: null
  };

  // --- Utilities ---
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function formatCurrency(amount) {
    return "₹" + Math.round(Number(amount) || 0).toLocaleString("en-IN");
  }

  function getTableLabel(tableId) {
    if (!tableId) return "टेबल निवडलेला नाही";
    if (tableId === "parcel") return "पार्सल / टेकअवे";
    const num = String(tableId).replace("table-", "");
    return "टेबल क्र. " + num;
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function getNextOrderId() {
    let seq = Number(localStorage.getItem(STORAGE_KEYS.ORDER_SEQ) || "103");
    seq += 1;
    localStorage.setItem(STORAGE_KEYS.ORDER_SEQ, String(seq));
    return "#HM-" + seq;
  }

  function getDishAvailability(dish) {
    const ov = state.menuOverrides[dish.id];
    return ov && typeof ov.available === "boolean" ? ov.available : true;
  }

  function getDishVariants(dish) {
    const ov = state.menuOverrides[dish.id];
    return dish.variants.map((v, idx) => {
      const customPrice = ov && ov.prices && typeof ov.prices[idx] === "number" ? ov.prices[idx] : v.price;
      return { ...v, price: customPrice };
    });
  }

  function getSelectedVariantIndex(dishId) {
    return state.selectedVariants[dishId] || 0;
  }

  // --- Initialization & Seed Demo Orders ---
  function seedDemoOrdersIfFirstRun() {
    if (localStorage.getItem(STORAGE_KEYS.INITIALIZED)) return;
    const now = Date.now();
    const demoOrders = [
      {
        id: "#HM-101",
        tableId: "table-3",
        tableLabel: "टेबल क्र. 3",
        customerName: "राजेश देशमुख",
        customerPhone: "9823011223",
        spice: "झणझणीत",
        notes: "तांबडा रस्सा थोडा जास्त द्यावा",
        paymentMode: "UPI / PhonePe / GPay",
        includeGst: true,
        items: [
          { id: "mutton-thali", name: "मराठा स्पेशल मटण थाळी", variantLabel: "फुल थाळी", price: 450, qty: 2 },
          { id: "solkadhi", name: "थंडगार कोकणी सोलकढी", variantLabel: "१ ग्लास", price: 70, qty: 2 }
        ],
        subtotal: 1040,
        gst: 52,
        total: 1092,
        status: "preparing",
        createdAt: new Date(now - 14 * 60000).toISOString(),
        source: "टेबल QR"
      },
      {
        id: "#HM-102",
        tableId: "table-7",
        tableLabel: "टेबल क्र. 7",
        customerName: "स्नेहा कुलकर्णी",
        customerPhone: "",
        spice: "मध्यम",
        notes: "कमी तेलकट",
        paymentMode: "रोख (Cash)",
        includeGst: true,
        items: [
          { id: "veg-thali", name: "शाकाहारी मराठमोळी थाळी", variantLabel: "स्पेशल थाळी", price: 260, qty: 2 },
          { id: "kothimbir-vadi", name: "खमंग कोथिंबीर वडी", variantLabel: "एक प्लेट (६ नग)", price: 120, qty: 1 }
        ],
        subtotal: 640,
        gst: 32,
        total: 672,
        status: "new",
        createdAt: new Date(now - 4 * 60000).toISOString(),
        source: "WhatsApp"
      }
    ];
    saveJSON(STORAGE_KEYS.ORDERS, demoOrders);
    localStorage.setItem(STORAGE_KEYS.ORDER_SEQ, "102");
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, "1");
  }

  function applyUrlTableParam() {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("table");
    if (!t) return;
    if (t.toLowerCase() === "parcel") {
      state.selectedTable = "parcel";
      saveJSON(STORAGE_KEYS.TABLE, "parcel");
      showToast("पार्सल / टेकअवे मोड आपोआप निवडला आहे!");
      return;
    }
    const num = parseInt(t, 10);
    if (!isNaN(num) && num >= 1 && num <= window.HOTEL_CONFIG.totalTables) {
      state.selectedTable = "table-" + num;
      saveJSON(STORAGE_KEYS.TABLE, state.selectedTable);
      showToast("टेबल क्र. " + num + " आपोआप निवडला गेला आहे!");
    }
  }

  function loadState() {
    seedDemoOrdersIfFirstRun();
    state.cart = loadJSON(STORAGE_KEYS.CART, []);
    state.selectedTable = loadJSON(STORAGE_KEYS.TABLE, "");
    state.orders = loadJSON(STORAGE_KEYS.ORDERS, []);
    state.menuOverrides = loadJSON(STORAGE_KEYS.MENU_OVERRIDES, {});
    applyUrlTableParam();
  }

  // --- Table Selector Rendering ---
  function getOccupiedTableIds() {
    const occupied = new Set();
    state.orders.forEach((o) => {
      if (o.status !== "completed") {
        occupied.add(o.tableId);
      }
    });
    return occupied;
  }

  function renderTableSelector() {
    const grid = document.getElementById("tableSelectorGrid");
    if (!grid) return;
    const occupied = getOccupiedTableIds();
    const total = window.HOTEL_CONFIG.totalTables;
    let html = "";

    for (let i = 1; i <= total; i++) {
      const id = "table-" + i;
      const isSelected = state.selectedTable === id;
      const isOccupied = occupied.has(id);
      const classes = ["table-pill-btn"];
      if (isSelected) classes.push("selected");
      else if (isOccupied) classes.push("occupied");
      html += `<button type="button" class="${classes.join(" ")}" data-table-id="${id}">टेबल ${i}</button>`;
    }

    const parcelClasses = ["table-pill-btn", "parcel-btn"];
    if (state.selectedTable === "parcel") parcelClasses.push("selected");
    else if (occupied.has("parcel")) parcelClasses.push("occupied");
    html += `<button type="button" class="${parcelClasses.join(" ")}" data-table-id="parcel">🛍️ पार्सल</button>`;

    grid.innerHTML = html;

    grid.querySelectorAll(".table-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedTable = btn.dataset.tableId;
        saveJSON(STORAGE_KEYS.TABLE, state.selectedTable);
        renderTableSelector();
        updateTableDisplays();
        showToast(getTableLabel(state.selectedTable) + " निवडला!");
      });
    });

    updateTableDisplays();
  }

  function updateTableDisplays() {
    const label = getTableLabel(state.selectedTable);
    const headerText = document.getElementById("headerTableText");
    const cartTableDisplay = document.getElementById("cartTableDisplay");
    const warningBox = document.getElementById("tableWarningBox");
    const mobileBarTable = document.getElementById("mobileBarTable");

    if (headerText) headerText.textContent = state.selectedTable ? label : "टेबल निवडा";
    if (cartTableDisplay) cartTableDisplay.textContent = state.selectedTable ? "🪑 " + label : "⚠️ टेबल निवडलेला नाही";
    if (warningBox) warningBox.classList.toggle("hidden", Boolean(state.selectedTable));
    if (mobileBarTable) mobileBarTable.textContent = state.selectedTable ? label : "कृपया टेबल निवडा";
  }

  // --- Category Tabs & Menu Rendering ---
  function renderCategoryTabs() {
    const wrap = document.getElementById("categoryTabs");
    if (!wrap) return;

    const html = window.MENU_CATEGORIES.map((cat) => {
      const count =
        cat.id === "all"
          ? window.MENU_ITEMS.length
          : window.MENU_ITEMS.filter((item) => item.category === cat.id).length;
      const activeClass = state.activeCategory === cat.id ? "active" : "";
      return `
        <button type="button" class="cat-tab-btn ${activeClass}" data-cat="${cat.id}">
          <span>${cat.icon}</span>
          <span>${cat.name}</span>
          <span class="cat-count">(${count})</span>
        </button>
      `;
    }).join("");

    wrap.innerHTML = html;
    wrap.querySelectorAll(".cat-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.cat;
        renderCategoryTabs();
        renderMenuGrid();
      });
    });
  }

  function getFilteredDishes() {
    const q = state.searchQuery.trim().toLowerCase();
    return window.MENU_ITEMS.filter((dish) => {
      if (state.activeCategory !== "all" && dish.category !== state.activeCategory) {
        return false;
      }
      if (state.dietFilter === "veg" && dish.type !== "veg") return false;
      if (state.dietFilter === "nonveg" && dish.type !== "nonveg") return false;
      if (state.dietFilter === "special" && !dish.chefSpecial && !dish.popular) return false;

      if (q) {
        const hay = (dish.name + " " + dish.description + " " + dish.keywords).toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }

  function getCartQuantityFor(dishId, variantLabel) {
    const key = dishId + "::" + variantLabel;
    const found = state.cart.find((c) => c.key === key);
    return found ? found.qty : 0;
  }

  function renderMenuGrid() {
    const grid = document.getElementById("menuGrid");
    const emptyState = document.getElementById("emptyMenuState");
    const countLabel = document.getElementById("menuResultsCount");
    const heading = document.getElementById("activeCategoryHeading");
    if (!grid) return;

    const catObj = window.MENU_CATEGORIES.find((c) => c.id === state.activeCategory);
    if (heading && catObj) {
      heading.textContent = `${catObj.icon} ${catObj.name}`;
    }

    const dishes = getFilteredDishes();
    if (countLabel) countLabel.textContent = `${dishes.length} पदार्थ`;

    if (dishes.length === 0) {
      grid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    grid.innerHTML = dishes
      .map((dish) => {
        const available = getDishAvailability(dish);
        const variants = getDishVariants(dish);
        const vIdx = Math.min(getSelectedVariantIndex(dish.id), variants.length - 1);
        const activeVar = variants[vIdx];
        const qtyInCart = getCartQuantityFor(dish.id, activeVar.label);

        const ribbonText = dish.chefSpecial ? "⭐ हॉटेल स्पेशल" : dish.popular ? "🔥 सर्वाधिक लोकप्रिय" : "";
        const spiceClass = dish.spiceLevel >= 3 ? "spice-tag hot" : "spice-tag";

        const variantPillsHtml =
          variants.length > 1
            ? `<div class="variant-pills">
                ${variants
                  .map(
                    (v, i) =>
                      `<button type="button" class="variant-btn ${i === vIdx ? "active" : ""}" data-dish-id="${dish.id}" data-var-idx="${i}">
                        ${v.label} • ${formatCurrency(v.price)}
                      </button>`
                  )
                  .join("")}
              </div>`
            : `<div class="dish-meta-row"><span>प्रमाण: <strong>${activeVar.label}</strong></span></div>`;

        const actionControl = !available
          ? `<button type="button" class="btn-add-dish" disabled>सध्या संपले</button>`
          : qtyInCart > 0
          ? `<div class="qty-stepper">
              <button type="button" class="dish-dec-btn" data-dish-id="${dish.id}" data-var-idx="${vIdx}">−</button>
              <span>${qtyInCart}</span>
              <button type="button" class="dish-inc-btn" data-dish-id="${dish.id}" data-var-idx="${vIdx}">+</button>
            </div>`
          : `<button type="button" class="btn-add-dish dish-add-btn" data-dish-id="${dish.id}" data-var-idx="${vIdx}">+ जोडा</button>`;

        return `
          <article class="dish-card ${available ? "" : "sold-out"}">
            <div class="dish-img-wrap">
              <img src="${dish.image}" alt="${dish.name}" class="dish-img" loading="lazy" />
              <div class="dish-badges-top">
                <span class="fssai-badge ${dish.type === "nonveg" ? "nonveg" : ""}" title="${dish.type === "nonveg" ? "मांसाहारी" : "शाकाहारी"}"></span>
                ${ribbonText ? `<span class="dish-ribbon">${ribbonText}</span>` : ""}
              </div>
              ${available ? "" : `<div class="soldout-overlay">सध्या उपलब्ध नाही</div>`}
            </div>
            <div class="dish-body">
              <div class="dish-meta-row">
                <span class="${spiceClass}">${dish.spiceLevel >= 3 ? "🌶️ " : ""}${dish.spice}</span>
                <span>⏱️ ${dish.prepTime}</span>
              </div>
              <h3 class="dish-title">${dish.name}</h3>
              <p class="dish-desc">${dish.description}</p>
              ${variantPillsHtml}
              <div class="dish-footer">
                <span class="dish-price">${formatCurrency(activeVar.price)}</span>
                ${actionControl}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Bind card interactions
    grid.querySelectorAll(".variant-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedVariants[btn.dataset.dishId] = Number(btn.dataset.varIdx);
        renderMenuGrid();
      });
    });

    grid.querySelectorAll(".dish-add-btn, .dish-inc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        modifyCartItem(btn.dataset.dishId, Number(btn.dataset.varIdx), 1);
      });
    });

    grid.querySelectorAll(".dish-dec-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        modifyCartItem(btn.dataset.dishId, Number(btn.dataset.varIdx), -1);
      });
    });
  }

  // --- Cart Operations ---
  function modifyCartItem(dishId, variantIdx, delta) {
    const dish = window.MENU_ITEMS.find((d) => d.id === dishId);
    if (!dish || !getDishAvailability(dish)) return;
    const variants = getDishVariants(dish);
    const variant = variants[variantIdx] || variants[0];
    const key = dish.id + "::" + variant.label;

    const existingIdx = state.cart.findIndex((item) => item.key === key);
    if (existingIdx === -1 && delta > 0) {
      state.cart.push({
        key,
        id: dish.id,
        name: dish.name,
        variantLabel: variant.label,
        price: variant.price,
        qty: 1,
        image: dish.image
      });
      showToast(`"${dish.name}" कार्टमध्ये जोडला!`);
    } else if (existingIdx !== -1) {
      state.cart[existingIdx].qty += delta;
      state.cart[existingIdx].price = variant.price;
      if (state.cart[existingIdx].qty <= 0) {
        state.cart.splice(existingIdx, 1);
      }
    }

    saveJSON(STORAGE_KEYS.CART, state.cart);
    renderMenuGrid();
    renderCart();
  }

  function calculateBill() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const includeGst = document.getElementById("includeGstCheckbox")?.checked ?? true;
    const gst = includeGst ? Math.round(subtotal * window.HOTEL_CONFIG.gstRate) : 0;
    const grandTotal = subtotal + gst;
    return { totalQty, subtotal, gst, grandTotal, includeGst };
  }

  function renderCart() {
    const list = document.getElementById("cartItemsList");
    const bill = calculateBill();
    if (!list) return;

    if (state.cart.length === 0) {
      list.innerHTML = `
        <div class="empty-cart-placeholder">
          <span class="empty-cart-icon">🛒</span>
          <p>तुमचा ऑर्डर कार्ट रिकामा आहे.</p>
          <small>मेन्यूमधून '<strong>+ जोडा</strong>' वर क्लिक करून पदार्थ निवडा.</small>
        </div>
      `;
    } else {
      list.innerHTML = state.cart
        .map(
          (item, idx) => `
          <div class="cart-item-row">
            <img src="${item.image}" alt="${item.name}" class="cart-item-thumb" />
            <div class="cart-item-info">
              <h4>${item.name}</h4>
              <div class="cart-item-sub">${item.variantLabel} • ${formatCurrency(item.price)}</div>
            </div>
            <div class="cart-item-controls">
              <div class="cart-mini-stepper">
                <button type="button" class="cart-dec-btn" data-idx="${idx}">−</button>
                <span>${item.qty}</span>
                <button type="button" class="cart-inc-btn" data-idx="${idx}">+</button>
              </div>
              <span class="cart-item-total">${formatCurrency(item.price * item.qty)}</span>
            </div>
          </div>
        `
        )
        .join("");

      list.querySelectorAll(".cart-inc-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = state.cart[Number(btn.dataset.idx)];
          if (item) {
            item.qty += 1;
            saveJSON(STORAGE_KEYS.CART, state.cart);
            renderMenuGrid();
            renderCart();
          }
        });
      });

      list.querySelectorAll(".cart-dec-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.idx);
          if (state.cart[idx]) {
            state.cart[idx].qty -= 1;
            if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
            saveJSON(STORAGE_KEYS.CART, state.cart);
            renderMenuGrid();
            renderCart();
          }
        });
      });
    }

    document.getElementById("summaryItemCount").textContent = bill.totalQty;
    document.getElementById("summarySubtotal").textContent = formatCurrency(bill.subtotal);
    document.getElementById("summaryGst").textContent = formatCurrency(bill.gst);
    document.getElementById("gstRow").classList.toggle("hidden", !bill.includeGst);
    document.getElementById("summaryGrandTotal").textContent = formatCurrency(bill.grandTotal);

    document.getElementById("headerCartCount").textContent = bill.totalQty;
    document.getElementById("headerCartTotal").textContent = formatCurrency(bill.grandTotal);

    const mobileBar = document.getElementById("mobileBottomBar");
    const mobileCount = document.getElementById("mobileBarCount");
    if (mobileBar && mobileCount) {
      mobileCount.textContent = `${bill.totalQty} आयटम • ${formatCurrency(bill.grandTotal)}`;
      mobileBar.classList.toggle("hidden", bill.totalQty === 0);
      mobileBar.classList.toggle("visible-mobile", bill.totalQty > 0);
    }
  }

  // --- WhatsApp Message Builder & Order Submission ---
  function buildWhatsAppMessage(order) {
    const timeStr = new Date(order.createdAt).toLocaleString("mr-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const lines = [
      `🚩 *${window.HOTEL_CONFIG.nameMarathi} — नवीन टेबल ऑर्डर* 🚩`,
      `━━━━━━━━━━━━━━━━━━`,
      `🧾 *ऑर्डर क्र.:* ${order.id}`,
      `🪑 *टेबल क्रमांक:* ${order.tableLabel}`,
      `🕒 *वेळ:* ${timeStr}`
    ];

    if (order.customerName) {
      lines.push(`👤 *ग्राहक:* ${order.customerName}${order.customerPhone ? " (" + order.customerPhone + ")" : ""}`);
    } else if (order.customerPhone) {
      lines.push(`📞 *मोबाईल:* ${order.customerPhone}`);
    }

    lines.push(`🌶️ *तिखटपणा:* ${order.spice}`);
    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`🍽️ *ऑर्डर केलेले पदार्थ:*`);

    order.items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.name} (${item.variantLabel}) × ${item.qty} = ${formatCurrency(item.price * item.qty)}`);
    });

    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`उप-एकूण: ${formatCurrency(order.subtotal)}`);
    if (order.includeGst) {
      lines.push(`जीएसटी (५%): ${formatCurrency(order.gst)}`);
    }
    lines.push(`💰 *एकूण बिल: ${formatCurrency(order.total)}*`);
    lines.push(`💳 *पेमेंट पद्धत:* ${order.paymentMode}`);

    if (order.notes) {
      lines.push(`📝 *विशेष सूचना:* ${order.notes}`);
    }

    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`🙏 कृपया ही ऑर्डर किचनकडे पाठवावी.`);
    return lines.join("\n");
  }

  function submitOrder(sendToWhatsApp) {
    if (state.cart.length === 0) {
      showToast("कृपया आधी मेन्यूमधून पदार्थ निवडा!");
      return;
    }
    if (!state.selectedTable) {
      showToast("⚠️ कृपया आधी तुमचा टेबल क्रमांक निवडा!");
      document.getElementById("tableSelectorSection")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const bill = calculateBill();
    const customerName = document.getElementById("customerNameInput").value.trim();
    const customerPhone = document.getElementById("customerPhoneInput").value.trim();
    const notes = document.getElementById("orderNotesInput").value.trim();
    const paymentMode = document.getElementById("paymentModeSelect").value;

    const newOrder = {
      id: getNextOrderId(),
      tableId: state.selectedTable,
      tableLabel: getTableLabel(state.selectedTable),
      customerName,
      customerPhone,
      spice: state.selectedSpice,
      notes,
      paymentMode,
      includeGst: bill.includeGst,
      items: state.cart.map((c) => ({
        id: c.id,
        name: c.name,
        variantLabel: c.variantLabel,
        price: c.price,
        qty: c.qty
      })),
      subtotal: bill.subtotal,
      gst: bill.gst,
      total: bill.grandTotal,
      status: "new",
      createdAt: new Date().toISOString(),
      source: sendToWhatsApp ? "WhatsApp" : "किचन KOT"
    };

    state.orders.unshift(newOrder);
    saveJSON(STORAGE_KEYS.ORDERS, state.orders);
    state.lastGeneratedOrder = newOrder;

    // Clear cart after placing order
    state.cart = [];
    saveJSON(STORAGE_KEYS.CART, state.cart);
    document.getElementById("orderNotesInput").value = "";

    renderMenuGrid();
    renderCart();
    renderTableSelector();
    refreshManagerDashboard();

    const waText = buildWhatsAppMessage(newOrder);
    const waUrl = `https://wa.me/${window.HOTEL_CONFIG.whatsappNumber}?text=${encodeURIComponent(waText)}`;

    // Show Order Success & Preview Modal
    document.getElementById("modalOrderId").textContent = newOrder.id;
    document.getElementById("modalOrderTable").textContent = newOrder.tableLabel;
    document.getElementById("waPreviewBox").textContent = waText;
    document.getElementById("modalOpenWaLink").href = waUrl;
    document.getElementById("orderSuccessModal").classList.remove("hidden");

    if (sendToWhatsApp) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast(`ऑर्डर ${newOrder.id} तयार! WhatsApp उघडत आहे...`);
    } else {
      showToast(`ऑर्डर ${newOrder.id} किचन सिस्टिममध्ये सेव्ह झाली!`);
    }
  }

  // --- Printable Thermal Bill / KOT ---
  function printOrderReceipt(order) {
    const printArea = document.getElementById("printReceiptArea");
    if (!printArea || !order) return;

    const timeStr = new Date(order.createdAt).toLocaleString("mr-IN");
    const rows = order.items
      .map(
        (it) => `
        <tr>
          <td>${it.name}<br/><small>${it.variantLabel}</small></td>
          <td>${it.qty}</td>
          <td style="text-align:right">${formatCurrency(it.price * it.qty)}</td>
        </tr>`
      )
      .join("");

    printArea.innerHTML = `
      <div class="print-receipt-box">
        <h2>🚩 ${window.HOTEL_CONFIG.nameMarathi}</h2>
        <p>${window.HOTEL_CONFIG.address}</p>
        <p>WhatsApp: ${window.HOTEL_CONFIG.whatsappDisplay}</p>
        <hr style="margin:8px 0;border-style:dashed;" />
        <p style="text-align:left"><strong>ऑर्डर क्र.:</strong> ${order.id}</p>
        <p style="text-align:left"><strong>टेबल:</strong> ${order.tableLabel}</p>
        <p style="text-align:left"><strong>वेळ:</strong> ${timeStr}</p>
        ${order.customerName ? `<p style="text-align:left"><strong>ग्राहक:</strong> ${order.customerName}</p>` : ""}
        <table class="print-receipt-table">
          <thead>
            <tr><th>पदार्थ</th><th>नग</th><th style="text-align:right">रक्कम</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p style="text-align:right">उप-एकूण: ${formatCurrency(order.subtotal)}</p>
        ${order.includeGst ? `<p style="text-align:right">GST (५%): ${formatCurrency(order.gst)}</p>` : ""}
        <p style="text-align:right;font-size:1.1rem"><strong>एकूण बिल: ${formatCurrency(order.total)}</strong></p>
        <p style="text-align:left"><small>तिखटपणा: ${order.spice} ${order.notes ? "| सूचना: " + order.notes : ""}</small></p>
        <hr style="margin:8px 0;border-style:dashed;" />
        <p>🙏 धन्यवाद! पुन्हा नक्की भेट द्या 🙏</p>
      </div>
    `;
    window.print();
  }

  // --- Manager Dashboard ---
  function refreshManagerDashboard() {
    updateKpis();
    renderKotGrid();
    renderFloorMap();
    renderMenuAdmin();
    renderReports();
  }

  function updateKpis() {
    const totalOrders = state.orders.length;
    const totalRevenue = state.orders.reduce((sum, o) => sum + o.total, 0);
    const occupiedTables = new Set(
      state.orders.filter((o) => o.status !== "completed" && o.tableId !== "parcel").map((o) => o.tableId)
    ).size;
    const pendingKots = state.orders.filter((o) => o.status === "new" || o.status === "preparing").length;

    document.getElementById("kpiTotalOrders").textContent = totalOrders;
    document.getElementById("kpiTotalRevenue").textContent = formatCurrency(totalRevenue);
    document.getElementById("kpiActiveTables").textContent = `${occupiedTables} / ${window.HOTEL_CONFIG.totalTables}`;
    document.getElementById("kpiPendingKots").textContent = pendingKots;
    document.getElementById("pendingKotBadge").textContent = pendingKots;
  }

  function getStatusMeta(status) {
    const map = {
      new: { label: "🆕 नवीन ऑर्डर", badgeClass: "badge-new", next: "preparing", nextLabel: "🔥 स्वयंपाक सुरू करा" },
      preparing: { label: "🔥 तयार होत आहे", badgeClass: "badge-preparing", next: "ready", nextLabel: "✅ तयार (Ready) करा" },
      ready: { label: "✅ सर्व्ह करण्यासाठी तयार", badgeClass: "badge-ready", next: "completed", nextLabel: "🏁 पूर्ण / बिल अदा" },
      completed: { label: "🏁 पूर्ण झाले", badgeClass: "badge-completed", next: null, nextLabel: "" }
    };
    return map[status] || map.new;
  }

  function renderKotGrid() {
    const grid = document.getElementById("kotGrid");
    if (!grid) return;

    const filtered = state.orders.filter((o) => state.kotFilter === "all" || o.status === state.kotFilter);
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-menu-state"><p class="empty-emoji">🧾</p><h3>या स्थितीमध्ये कोणतीही ऑर्डर नाही</h3></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((order) => {
        const meta = getStatusMeta(order.status);
        const timeStr = new Date(order.createdAt).toLocaleTimeString("mr-IN", { hour: "2-digit", minute: "2-digit" });
        const waUrl = `https://wa.me/${window.HOTEL_CONFIG.whatsappNumber}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;

        return `
          <div class="kot-card status-${order.status}">
            <div class="kot-head">
              <div>
                <strong>${order.id} • ${order.tableLabel}</strong>
                <div class="cart-item-sub">${timeStr} • ${order.source} ${order.customerName ? "• " + order.customerName : ""}</div>
              </div>
              <span class="kot-status-badge ${meta.badgeClass}">${meta.label}</span>
            </div>
            <ul class="kot-items-ul">
              ${order.items.map((it) => `<li><span>${it.name} (${it.variantLabel}) × ${it.qty}</span><strong>${formatCurrency(it.price * it.qty)}</strong></li>`).join("")}
            </ul>
            <div class="dish-meta-row">
              <span>🌶️ ${order.spice}${order.notes ? " • 📝 " + order.notes : ""}</span>
              <strong>एकूण: ${formatCurrency(order.total)}</strong>
            </div>
            <div class="kot-actions">
              ${
                meta.next
                  ? `<button type="button" class="btn-gold-sm kot-advance-btn" data-order-id="${order.id}" data-next="${meta.next}">${meta.nextLabel}</button>`
                  : ""
              }
              <button type="button" class="btn-outline kot-print-btn" data-order-id="${order.id}">🖨️ प्रिंट</button>
              <a class="btn-outline" href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">📲 WhatsApp</a>
            </div>
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll(".kot-advance-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const order = state.orders.find((o) => o.id === btn.dataset.orderId);
        if (order) {
          order.status = btn.dataset.next;
          saveJSON(STORAGE_KEYS.ORDERS, state.orders);
          renderTableSelector();
          refreshManagerDashboard();
          showToast(`${order.id} स्थिती अपडेट केली!`);
        }
      });
    });

    grid.querySelectorAll(".kot-print-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const order = state.orders.find((o) => o.id === btn.dataset.orderId);
        if (order) printOrderReceipt(order);
      });
    });
  }

  function renderFloorMap() {
    const grid = document.getElementById("floorMapGrid");
    if (!grid) return;

    const tableIds = [];
    for (let i = 1; i <= window.HOTEL_CONFIG.totalTables; i++) tableIds.push("table-" + i);
    tableIds.push("parcel");

    grid.innerHTML = tableIds
      .map((tid) => {
        const activeOrders = state.orders.filter((o) => o.tableId === tid && o.status !== "completed");
        const totalAmt = activeOrders.reduce((s, o) => s + o.total, 0);
        const allReady = activeOrders.length > 0 && activeOrders.every((o) => o.status === "ready");
        const cardClass = activeOrders.length === 0 ? "" : allReady ? "ready" : "occupied";
        const stateLabel =
          activeOrders.length === 0
            ? "🟢 रिकामे (उपलब्ध)"
            : allReady
            ? "✅ सर्व्ह तयार (" + activeOrders.length + " ऑर्डर)"
            : "🟠 ऑर्डर चालू (" + activeOrders.length + " ऑर्डर)";

        return `
          <div class="floor-table-card ${cardClass}" data-tid="${tid}">
            <div class="floor-table-num">${getTableLabel(tid)}</div>
            <div class="floor-table-state">${stateLabel}</div>
            <div class="floor-table-amount">${activeOrders.length > 0 ? formatCurrency(totalAmt) : "—"}</div>
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll(".floor-table-card").forEach((card) => {
      card.addEventListener("click", () => openTableDetailModal(card.dataset.tid));
    });
  }

  function openTableDetailModal(tableId) {
    const modal = document.getElementById("tableDetailModal");
    const title = document.getElementById("tableDetailTitle");
    const body = document.getElementById("tableDetailBody");
    const activeOrders = state.orders.filter((o) => o.tableId === tableId && o.status !== "completed");

    title.textContent = "🪑 " + getTableLabel(tableId) + " — बिल तपशील";

    if (activeOrders.length === 0) {
      body.innerHTML = `
        <p>हा टेबल सध्या रिकामा आहे.</p>
        <button type="button" class="btn-gold-sm" id="selectThisTableForOrderBtn">या टेबलावर नवीन ऑर्डर घ्या →</button>
      `;
      modal.classList.remove("hidden");
      document.getElementById("selectThisTableForOrderBtn").addEventListener("click", () => {
        state.selectedTable = tableId;
        saveJSON(STORAGE_KEYS.TABLE, tableId);
        modal.classList.add("hidden");
        switchMainView("customer");
        renderTableSelector();
      });
      return;
    }

    const combinedTotal = activeOrders.reduce((s, o) => s + o.total, 0);
    body.innerHTML = `
      <div class="token-banner">
        <span>एकूण चालू ऑर्डर्स: ${activeOrders.length}</span>
        <span>एकूण बिल: ${formatCurrency(combinedTotal)}</span>
      </div>
      ${activeOrders
        .map(
          (o) => `
          <div style="border:1px solid var(--cream-200);border-radius:10px;padding:10px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <strong>${o.id}</strong>
              <span>${getStatusMeta(o.status).label}</span>
            </div>
            ${o.items.map((it) => `<div style="display:flex;justify-content:space-between;font-size:0.86rem;"><span>${it.name} (${it.variantLabel}) × ${it.qty}</span><span>${formatCurrency(it.price * it.qty)}</span></div>`).join("")}
          </div>
        `
        )
        .join("")}
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn-whatsapp" id="settleTableBtn">✅ बिल अदा करा व टेबल मोकळे करा</button>
        <button type="button" class="btn-outline" id="printFirstTableOrderBtn">🖨️ बिल प्रिंट करा</button>
      </div>
    `;
    modal.classList.remove("hidden");

    document.getElementById("settleTableBtn").addEventListener("click", () => {
      state.orders.forEach((o) => {
        if (o.tableId === tableId && o.status !== "completed") {
          o.status = "completed";
        }
      });
      saveJSON(STORAGE_KEYS.ORDERS, state.orders);
      modal.classList.add("hidden");
      renderTableSelector();
      refreshManagerDashboard();
      showToast(`${getTableLabel(tableId)} चे बिल अदा करून टेबल मोकळा केला!`);
    });

    document.getElementById("printFirstTableOrderBtn").addEventListener("click", () => {
      printOrderReceipt(activeOrders[0]);
    });
  }

  function renderMenuAdmin() {
    const tbody = document.getElementById("menuAdminTableBody");
    if (!tbody) return;

    tbody.innerHTML = window.MENU_ITEMS.map((dish) => {
      const available = getDishAvailability(dish);
      const variants = getDishVariants(dish);
      const cat = window.MENU_CATEGORIES.find((c) => c.id === dish.category);

      return `
        <tr>
          <td>
            <div class="admin-dish-cell">
              <img src="${dish.image}" alt="${dish.name}" />
              <div>
                <strong>${dish.name}</strong>
                <div class="cart-item-sub">${variants[0].label}</div>
              </div>
            </div>
          </td>
          <td>${dish.type === "veg" ? "🟢 शाकाहारी" : "🔴 मांसाहारी"}</td>
          <td>${cat ? cat.name : ""}</td>
          <td>
            <input type="number" class="admin-price-input" data-dish-id="${dish.id}" value="${variants[0].price}" min="10" style="width:82px;padding:5px 8px;border-radius:6px;border:1px solid var(--cream-200);" />
          </td>
          <td>
            <button type="button" class="stock-toggle-btn ${available ? "in-stock" : "out-stock"}" data-dish-id="${dish.id}">
              ${available ? "उपलब्ध (In Stock)" : "संपले (Sold Out)"}
            </button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll(".stock-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.dishId;
        const dish = window.MENU_ITEMS.find((d) => d.id === id);
        if (!state.menuOverrides[id]) state.menuOverrides[id] = {};
        state.menuOverrides[id].available = !getDishAvailability(dish);
        saveJSON(STORAGE_KEYS.MENU_OVERRIDES, state.menuOverrides);
        renderMenuAdmin();
        renderMenuGrid();
        showToast(`${dish.name} स्टॉक स्थिती बदलली!`);
      });
    });

    tbody.querySelectorAll(".admin-price-input").forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.dishId;
        const val = Math.max(10, Number(input.value) || 0);
        if (!state.menuOverrides[id]) state.menuOverrides[id] = {};
        if (!state.menuOverrides[id].prices) state.menuOverrides[id].prices = {};
        state.menuOverrides[id].prices[0] = val;
        saveJSON(STORAGE_KEYS.MENU_OVERRIDES, state.menuOverrides);
        renderMenuGrid();
        showToast("किंमत अपडेट केली!");
      });
    });
  }

  function renderReports() {
    const grid = document.getElementById("reportsGrid");
    if (!grid) return;

    const dishStats = {};
    const paymentStats = {};

    state.orders.forEach((o) => {
      paymentStats[o.paymentMode] = (paymentStats[o.paymentMode] || 0) + o.total;
      o.items.forEach((it) => {
        if (!dishStats[it.name]) dishStats[it.name] = { qty: 0, revenue: 0 };
        dishStats[it.name].qty += it.qty;
        dishStats[it.name].revenue += it.price * it.qty;
      });
    });

    const topDishes = Object.entries(dishStats)
      .sort((a, b) => b[1].qty - a[1].qty)
      .slice(0, 6);

    const paymentEntries = Object.entries(paymentStats);

    grid.innerHTML = `
      <div class="report-card">
        <h3>🏆 सर्वाधिक विकले गेलेले पदार्थ</h3>
        <ul class="report-list">
          ${
            topDishes.length
              ? topDishes.map(([name, st]) => `<li><span>${name} (${st.qty} नग)</span><strong>${formatCurrency(st.revenue)}</strong></li>`).join("")
              : "<li>अद्याप कोणतीही विक्री नोंदवलेली नाही.</li>"
          }
        </ul>
      </div>
      <div class="report-card">
        <h3>💳 पेमेंटनुसार जमा रक्कम</h3>
        <ul class="report-list">
          ${
            paymentEntries.length
              ? paymentEntries.map(([mode, amt]) => `<li><span>${mode}</span><strong>${formatCurrency(amt)}</strong></li>`).join("")
              : "<li>अद्याप कोणताही पेमेंट डेटा नाही.</li>"
          }
        </ul>
      </div>
    `;
  }

  function exportOrdersCsv() {
    if (state.orders.length === 0) {
      showToast("डाउनलोड करण्यासाठी कोणतीही ऑर्डर नाही!");
      return;
    }
    const headers = ["ऑर्डर क्र.", "टेबल", "वेळ", "ग्राहक", "स्थिती", "पदार्थ", "उप-एकूण", "GST", "एकूण बिल", "पेमेंट"];
    const rows = state.orders.map((o) => [
      o.id,
      o.tableLabel,
      new Date(o.createdAt).toLocaleString("mr-IN"),
      o.customerName || "-",
      getStatusMeta(o.status).label,
      o.items.map((i) => `${i.name} (${i.variantLabel}) x${i.qty}`).join(" | "),
      o.subtotal,
      o.gst,
      o.total,
      o.paymentMode
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hotel-maratha-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("विक्री CSV फाईल डाउनलोड झाली!");
  }

  // --- QR Code Modal Logic ---
  function renderDeterministicQrSvg(seedText) {
    // Visual deterministic QR-style matrix SVG containing corner finder squares + hashed data grid
    const size = 21;
    const cell = 7;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    function isFinder(r, c) {
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= size - 7;
      const inBottomLeft = r >= size - 7 && c < 7;
      return inTopLeft || inTopRight || inBottomLeft;
    }

    function finderFilled(r, c) {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    }

    let rects = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let filled = false;
        if (isFinder(r, c)) {
          filled = finderFilled(r, c);
        } else {
          hash ^= (r * 31 + c * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          filled = ((hash >>> 3) & 1) === 1;
        }
        if (filled) {
          rects += `<rect x="${(c + 1) * cell}" y="${(r + 1) * cell}" width="${cell}" height="${cell}" fill="#4a0e0e"/>`;
        }
      }
    }

    const totalPx = (size + 2) * cell;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalPx}" height="${totalPx}" viewBox="0 0 ${totalPx} ${totalPx}" role="img" aria-label="टेबल QR कोड"><rect width="100%" height="100%" fill="#ffffff"/>${rects}</svg>`;
  }

  function buildTableUrl(val) {
    const base = window.location.href.split("?")[0];
    return `${base}?table=${val}`;
  }

  function updateQrModalPreview() {
    const select = document.getElementById("qrTableSelect");
    if (!select) return;
    const val = select.value;
    const url = buildTableUrl(val);
    const label = val === "parcel" ? "पार्सल / टेकअवे काउंटर" : `टेबल क्रमांक ${val}`;

    document.getElementById("qrTableTitle").textContent = label;
    document.getElementById("qrUrlText").textContent = url;
    document.getElementById("qrVisualBox").innerHTML = renderDeterministicQrSvg(url);
  }

  function initQrModal() {
    const select = document.getElementById("qrTableSelect");
    if (!select) return;
    let opts = "";
    for (let i = 1; i <= window.HOTEL_CONFIG.totalTables; i++) {
      opts += `<option value="${i}">टेबल क्रमांक ${i}</option>`;
    }
    opts += `<option value="parcel">पार्सल / टेकअवे</option>`;
    select.innerHTML = opts;
    select.addEventListener("change", updateQrModalPreview);
    updateQrModalPreview();
  }

  // --- View Switching ---
  function switchMainView(viewName) {
    state.activeView = viewName;
    document.getElementById("customerView").classList.toggle("active", viewName === "customer");
    document.getElementById("managerView").classList.toggle("active", viewName === "manager");
    document.getElementById("navCustomerBtn").classList.toggle("active", viewName === "customer");
    document.getElementById("navManagerBtn").classList.toggle("active", viewName === "manager");
    if (viewName === "manager") {
      refreshManagerDashboard();
    }
  }

  // --- Event Binding ---
  function bindEvents() {
    // Top Navigation
    document.getElementById("navCustomerBtn").addEventListener("click", () => switchMainView("customer"));
    document.getElementById("navManagerBtn").addEventListener("click", () => switchMainView("manager"));

    // Header Table Chip & Mobile Cart Scroll
    document.getElementById("headerTableChip").addEventListener("click", () => {
      switchMainView("customer");
      document.getElementById("tableSelectorSection")?.scrollIntoView({ behavior: "smooth" });
    });

    const scrollToCart = () => {
      document.getElementById("cartSidebar")?.scrollIntoView({ behavior: "smooth" });
    };
    document.getElementById("mobileCartBtn").addEventListener("click", scrollToCart);
    document.getElementById("mobileViewCartBtn").addEventListener("click", scrollToCart);
    document.getElementById("mobileBarSummaryTrigger").addEventListener("click", scrollToCart);

    // Quick Add Hero Special
    document.getElementById("quickAddSpecialBtn").addEventListener("click", () => {
      modifyCartItem("chicken-thali", 0, 1);
    });

    // Search
    const searchInput = document.getElementById("menuSearchInput");
    const clearSearchBtn = document.getElementById("clearSearchBtn");
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      clearSearchBtn.classList.toggle("hidden", !state.searchQuery);
      renderMenuGrid();
    });
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      state.searchQuery = "";
      clearSearchBtn.classList.add("hidden");
      renderMenuGrid();
    });

    // Diet Filters
    document.querySelectorAll(".diet-filters .filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".diet-filters .filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        state.dietFilter = chip.dataset.diet;
        renderMenuGrid();
      });
    });

    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      state.activeCategory = "all";
      state.dietFilter = "all";
      state.searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.classList.add("hidden");
      document.querySelectorAll(".diet-filters .filter-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.diet === "all");
      });
      renderCategoryTabs();
      renderMenuGrid();
    });

    // Spice Selector
    document.querySelectorAll("#spiceChoiceRow .spice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#spiceChoiceRow .spice-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.selectedSpice = btn.dataset.spice;
      });
    });

    // GST Checkbox & Clear Cart
    document.getElementById("includeGstCheckbox").addEventListener("change", renderCart);
    document.getElementById("clearCartBtn").addEventListener("click", () => {
      if (state.cart.length === 0) return;
      state.cart = [];
      saveJSON(STORAGE_KEYS.CART, state.cart);
      renderMenuGrid();
      renderCart();
      showToast("कार्ट रिकामा केला आहे.");
    });

    // Order Submit Buttons
    document.getElementById("sendWhatsappBtn").addEventListener("click", () => submitOrder(true));
    document.getElementById("saveKotOnlyBtn").addEventListener("click", () => submitOrder(false));

    // Success Modal
    document.getElementById("closeSuccessModalBtn").addEventListener("click", () => {
      document.getElementById("orderSuccessModal").classList.add("hidden");
    });
    document.getElementById("copyWaMessageBtn").addEventListener("click", () => {
      const txt = document.getElementById("waPreviewBox").textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => showToast("WhatsApp मेसेज कॉपी केला!"));
      }
    });
    document.getElementById("printCurrentOrderBtn").addEventListener("click", () => {
      if (state.lastGeneratedOrder) printOrderReceipt(state.lastGeneratedOrder);
    });

    // QR Modal
    document.getElementById("openQrModalBtn").addEventListener("click", () => {
      updateQrModalPreview();
      document.getElementById("qrModal").classList.remove("hidden");
    });
    document.getElementById("closeQrModalBtn").addEventListener("click", () => {
      document.getElementById("qrModal").classList.add("hidden");
    });
    document.getElementById("copyQrLinkBtn").addEventListener("click", () => {
      const url = document.getElementById("qrUrlText").textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => showToast("टेबल QR लिंक कॉपी केली!"));
      }
    });
    document.getElementById("testTableUrlBtn").addEventListener("click", () => {
      const val = document.getElementById("qrTableSelect").value;
      state.selectedTable = val === "parcel" ? "parcel" : "table-" + val;
      saveJSON(STORAGE_KEYS.TABLE, state.selectedTable);
      document.getElementById("qrModal").classList.add("hidden");
      switchMainView("customer");
      renderTableSelector();
      showToast(getTableLabel(state.selectedTable) + " सक्रिय केला!");
    });

    // Table Detail Modal
    document.getElementById("closeTableDetailBtn").addEventListener("click", () => {
      document.getElementById("tableDetailModal").classList.add("hidden");
    });

    // Manager Subtabs
    document.querySelectorAll(".manager-subtabs .subtab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSubtab = btn.dataset.subtab;
        document.querySelectorAll(".manager-subtabs .subtab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".subtab-panel").forEach((p) => p.classList.remove("active"));
        document.getElementById("subtab-" + state.activeSubtab).classList.add("active");
      });
    });

    // KOT Filters
    document.querySelectorAll(".kot-filter-bar .filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".kot-filter-bar .filter-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.kotFilter = btn.dataset.kotFilter;
        renderKotGrid();
      });
    });

    // Manager Top Actions
    document.getElementById("exportCsvBtn").addEventListener("click", exportOrdersCsv);
    document.getElementById("loadDemoOrdersBtn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
      seedDemoOrdersIfFirstRun();
      state.orders = loadJSON(STORAGE_KEYS.ORDERS, []);
      renderTableSelector();
      refreshManagerDashboard();
      showToast("नमुना ऑर्डर्स पुन्हा लोड केल्या!");
    });
    document.getElementById("clearAllOrdersBtn").addEventListener("click", () => {
      state.orders = [];
      saveJSON(STORAGE_KEYS.ORDERS, []);
      renderTableSelector();
      refreshManagerDashboard();
      showToast("सर्व ऑर्डर्स साफ केल्या!");
    });
  }

  // --- Bootstrap ---
  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    initQrModal();
    bindEvents();
    renderTableSelector();
    renderCategoryTabs();
    renderMenuGrid();
    renderCart();
    refreshManagerDashboard();
  });
})();
