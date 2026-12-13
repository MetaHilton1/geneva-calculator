const apartmentSelect = document.getElementById("apartmentType");
const areaInput = document.getElementById("area");

const extraCheckboxes = document.querySelectorAll(".extra-service");
const noExtrasCheck = document.getElementById("noExtrasCheck");

const deliveryCheck = document.getElementById("deliveryCheck");
const deliveryBox = document.getElementById("deliveryBox");
const addressInput = document.getElementById("address");
const kmInput = document.getElementById("km");

const parkingSelect = document.getElementById("parking");
const clientNameInput = document.getElementById("clientName");
const clientContactInput = document.getElementById("clientContact");

const calcBtn = document.getElementById("calcBtn");
const resetBtn = document.getElementById("resetBtn");
const copyBtn = document.getElementById("copyBtn");
const result = document.getElementById("result");

const deliveryRatePerKm = 25;
let lastOrderText = "";

// Если выбрано "Это не нужно" — снимаем все доп. услуги
noExtrasCheck.addEventListener("change", () => {
  if (noExtrasCheck.checked) {
    extraCheckboxes.forEach((box) => {
      box.checked = false;
    });
  }
});

// Если выбрана любая доп. услуга — снимаем галочку "Это не нужно"
extraCheckboxes.forEach((box) => {
  box.addEventListener("change", () => {
    if (box.checked) {
      noExtrasCheck.checked = false;
    }
  });
});

// Показываем или скрываем поля доставки
deliveryCheck.addEventListener("change", () => {
  deliveryBox.style.display = deliveryCheck.checked ? "block" : "none";
});

calcBtn.addEventListener("click", () => {
  const movePrice = Number(apartmentSelect.value);
  const moveLabel = apartmentSelect.options[apartmentSelect.selectedIndex].text;
  const area = Number(areaInput.value);

  if (movePrice > 0 && (area <= 0 || Number.isNaN(area))) {
    result.textContent = "Ошибка: укажи примерную площадь квартиры в м².";
    lastOrderText = "";
    return;
  }

  // Считаем выбранные доп. услуги
  let extrasTotal = 0;
  const selectedExtras = [];
  extraCheckboxes.forEach((box) => {
    if (box.checked) {
      extrasTotal += Number(box.value);
      selectedExtras.push(box.dataset.name);
    }
  });

  // Считаем доставку
  let deliveryTotal = 0;
  let km = 0;
  if (deliveryCheck.checked) {
    km = Number(kmInput.value);
    if (km < 0 || Number.isNaN(km)) {
      result.textContent = "Ошибка: укажи расстояние в км (0 или больше).";
      lastOrderText = "";
      return;
    }
    deliveryTotal = km * deliveryRatePerKm;
  }

  const subtotal = movePrice + extrasTotal + deliveryTotal;

  // Проверяем скидку 10%
  const clientName = clientNameInput.value.trim();
  const clientContact = clientContactInput.value.trim();
  const hasDiscount = clientName.length > 0 && clientContact.length > 0;

  const discountAmount = hasDiscount ? subtotal * 0.10 : 0;
  const finalTotal = Math.round((subtotal - discountAmount) * 100) / 100;

  // Собираем детализацию для экрана
  const details = [];
  if (movePrice > 0) {
    details.push(`переезд (~${area} м²): ${movePrice} CHF`);
  }
  if (extrasTotal > 0) {
    details.push(`доп. услуги (${selectedExtras.join(", ")}): ${extrasTotal} CHF`);
  }
  if (deliveryCheck.checked) {
    details.push(`доставка: ${deliveryTotal} CHF`);
  }
  if (hasDiscount) {
    details.push(`скидка 10%: -${Math.round(discountAmount * 100) / 100} CHF`);
  }

  const summary = details.length > 0 ? details.join(" | ") : "услуги не выбраны";
  result.textContent = `Итого: ${finalTotal} CHF (${summary}). Парковка: ${parkingSelect.value}.`;

  // Формируем красивую текстовую заявку для буфера обмена
  const lines = [
    "📋 ЗАЯВКА НА УСЛУГИ",
    `• Переезд: ${movePrice > 0 ? `${moveLabel} (~${area} м²)` : "не требуется"}`,
    `• Доп. работы: ${selectedExtras.length > 0 ? selectedExtras.join(", ") : "не требуются"}`,
    `• Доставка с магазина: ${deliveryCheck.checked ? `да, ${km} км (${deliveryTotal} CHF), адрес: ${addressInput.value.trim() || "не указан"}` : "не требуется"}`,
    `• Парковка: ${parkingSelect.value}`,
    `• Клиент: ${clientName || "не указано"} (${clientContact || "контакт не указан"})`,
    hasDiscount ? `• Скидка 10%: -${Math.round(discountAmount * 100) / 100} CHF` : null,
    `💰 ИТОГО: ${finalTotal} CHF`
  ].filter(Boolean);

  lastOrderText = lines.join("\n");
});

copyBtn.addEventListener("click", async () => {
  if (!lastOrderText) {
    result.textContent = "Сначала нажми «Посчитать», чтобы сформировать заявку.";
    return;
  }

  await navigator.clipboard.writeText(lastOrderText);
  copyBtn.textContent = "Скопировано!";
  setTimeout(() => {
    copyBtn.textContent = "Копировать заявку";
  }, 2000);
});

resetBtn.addEventListener("click", () => {
  apartmentSelect.value = "350";
  areaInput.value = 30;
  extraCheckboxes.forEach((box) => {
    box.checked = false;
  });
  noExtrasCheck.checked = false;
  deliveryCheck.checked = false;
  deliveryBox.style.display = "none";
  addressInput.value = "";
  kmInput.value = 10;
  parkingSelect.selectedIndex = 0;
  clientNameInput.value = "";
  clientContactInput.value = "";
  lastOrderText = "";
  result.textContent = "Итого: —";
});