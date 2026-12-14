const calendarEl = document.getElementById("calendar");
const uploadGrid = document.getElementById("uploadGrid");
const printBtn = document.getElementById("printBtn");
const resetAllBtn = document.getElementById("resetAllBtn");

const monthNames = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4",
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

const weekNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

// === DỮ LIỆU LỊCH ÂM 2027 ===
const lunarStart = [
  [24, 31], [1, 28], [2, 31], [3, 30],
  [4, 31], [5, 30], [6, 31], [7, 31],
  [8, 30], [9, 31], [10, 30], [10, 31]
];

// Lưu ảnh, vị trí và tỷ lệ cho từng tháng
let monthData = {};
for (let m = 0; m < 12; m++) {
  monthData[m] = {
    image: null,
    scale: 1.0,
    offsetX: 0,
    offsetY: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0
  };
}

// === GIAO DIỆN TẢI ẢNH ===
function buildUploadGrid() {
  uploadGrid.innerHTML = "";
  for (let m = 0; m < 12; m++) {
    const div = document.createElement("div");
    div.className = "month-upload-item";
    div.innerHTML = `
      <label>${monthNames[m]}</label>
      <input type="file" accept="image/*" data-month="${m}" class="month-input">
      <div class="range-label">🔍 Kích thước ảnh</div>
      <input type="range" min="100" max="300" value="100" data-month="${m}" class="scale-slider">
      <div class="range-label" id="scaleValue-${m}">100%</div>
    `;
    uploadGrid.appendChild(div);
  }

  // Tải ảnh
  document.querySelectorAll(".month-input").forEach(input => {
    input.addEventListener("change", function () {
      const m = parseInt(this.dataset.month);
      const file = this.files[0];
      if (file) {
        monthData[m].image = URL.createObjectURL(file);
        monthData[m].offsetX = 0;
        monthData[m].offsetY = 0;
        monthData[m].scale = 1.0;
        document.querySelector(`.scale-slider[data-month="${m}"]`).value = 100;
        document.getElementById(`scaleValue-${m}`).textContent = "100%";
        renderCalendar();
      }
    });
  });

  // Thanh trượt zoom
  document.querySelectorAll(".scale-slider").forEach(slider => {
    slider.addEventListener("input", function () {
      const m = parseInt(this.dataset.month);
      const value = parseInt(this.value);
      monthData[m].scale = value / 100;
      document.getElementById(`scaleValue-${m}`).textContent = value + "%";
      updatePhotoTransform(m);
    });
  });
}

// === CẬP NHẬT VỊ TRÍ + KÍCH THƯỚC ẢNH ===
function updatePhotoTransform(monthIdx) {
  const img = document.querySelector(`.month-photo[data-month="${monthIdx}"]`);
  if (img) {
    const d = monthData[monthIdx];
    img.style.transform = `translate(${d.offsetX}px, ${d.offsetY}px) scale(${d.scale})`;
  }
}

// === KÉO DI CHUYỂN ẢNH ===
function setupDrag(monthIdx) {
  const container = document.querySelector(`.month-photo-container[data-month="${monthIdx}"]`);
  if (!container) return;
  
  const d = monthData[monthIdx];

  // Chuột xuống / chạm vào
  const startHandler = (e) => {
    d.isDragging = true;
    const clientX = e.type === "mousedown" ? e.clientX : e.touches[0].clientX;
    const clientY = e.type === "mousedown" ? e.clientY : e.touches[0].clientY;
    d.lastX = clientX;
    d.lastY = clientY;
    container.style.cursor = "grabbing";
  };

  // Kéo di chuyển
  const moveHandler = (e) => {
    if (!d.isDragging) return;
    e.preventDefault();
    const clientX = e.type === "mousemove" ? e.clientX : e.touches[0].clientX;
    const clientY = e.type === "mousemove" ? e.clientY : e.touches[0].clientY;
    
    const dx = clientX - d.lastX;
    const dy = clientY - d.lastY;
    
    d.offsetX += dx;
    d.offsetY += dy;
    d.lastX = clientX;
    d.lastY = clientY;
    
    updatePhotoTransform(monthIdx);
  };

  // Thả chuột / ngừng chạm
  const endHandler = () => {
    d.isDragging = false;
    container.style.cursor = "move";
  };

  container.addEventListener("mousedown", startHandler);
  document.addEventListener("mousemove", moveHandler);
  document.addEventListener("mouseup", endHandler);
  
  container.addEventListener("touchstart", startHandler);
  document.addEventListener("touchmove", moveHandler, { passive: false });
  document.addEventListener("touchend", endHandler);
  
  container.style.cursor = "move";
}

// === TÍNH NGÀY ÂM ===
function getLunarDay(monthIdx, daySolar) {
  const [startLunarDay, daysInMonth] = lunarStart[monthIdx];
  let lunarDay = startLunarDay + daySolar - 1;
  let lunarMonth = monthIdx + 1;
  
  if (monthIdx === 0 && lunarDay > 30) {
    lunarDay -= 30;
    lunarMonth = 1;
  } else if (lunarDay > daysInMonth) {
    lunarDay -= daysInMonth;
    lunarMonth++;
  }
  
  return { day: lunarDay, month: lunarMonth };
}

// === TẠO LỊCH ===
function renderCalendar() {
  calendarEl.innerHTML = "";

  for (let m = 0; m < 12; m++) {
    const firstDayOfWeek = new Date(2027, m, 1).getDay();
    const totalDays = lunarStart[m][1];
    const d = monthData[m];

    const monthDiv = document.createElement("div");
    monthDiv.className = "month";

    let html = "";
    
    // Khung ảnh tỷ lệ 16:9
    html += `<div class="month-photo-container" data-month="${m}">`;
    if (d.image) {
      html += `
        <img class="month-photo" data-month="${m}" src="${d.image}" alt="${monthNames[m]}"
             style="transform: translate(${d.offsetX}px, ${d.offsetY}px) scale(${d.scale});">
      `;
    } else {
      html += `<div class="month-photo-placeholder">📷 Thêm ảnh cho ${monthNames[m]}</div>`;
    }
    html += `</div>`;

    html += `
      <div class="month-content">
        <h3>${monthNames[m]} / 2027</h3>
        <div class="lunar-year">Năm Đinh Mùi</div>
        <table>
          <tr>
    `;

    weekNames.forEach(w => {
      html += `<th>${w}</th>`;
    });

    html += `</tr><tr>`;

    // Ô trống đầu tháng
    for (let i = 0; i < firstDayOfWeek; i++) {
      html += `<td></td>`;
    }

    // Tạo từng ngày
    for (let day = 1; day <= totalDays; day++) {
      const cellPos = firstDayOfWeek + day - 1;
      if (cellPos % 7 === 0 && day !== 1) {
        html += `</tr><tr>`;
      }

      const lunar = getLunarDay(m, day);
      
      let cellClass = "";
      if (lunar.day === 1) cellClass = "newmoon";
      if (lunar.day === 15) cellClass = "fullmoon";

      html += `
        <td class="${cellClass}">
          <span class="solar">${day}</span>
          <span class="lunar">${lunar.day}/${lunar.month}</span>
        </td>
      `;
    }

    html += `
        </tr>
      </table>
      <div class="month-footer">FinMedia – FinCofes</div>
      </div>
    `;

    monthDiv.innerHTML = html;
    calendarEl.appendChild(monthDiv);
    
    // Kích hoạt kéo di chuyển nếu có ảnh
    if (d.image) {
      setTimeout(() => setupDrag(m), 10);
    }
  }
}

// === NÚT IN ===
printBtn.addEventListener("click", function () {
  window.print();
});

// === NÚT XÓA TẤT CẢ ===
resetAllBtn.addEventListener("click", function () {
  for (let m = 0; m < 12; m++) {
    monthData[m].image = null;
    monthData[m].scale = 1.0;
    monthData[m].offsetX = 0;
    monthData[m].offsetY = 0;
    document.querySelector(`.scale-slider[data-month="${m}"]`).value = 100;
    document.getElementById(`scaleValue-${m}`).textContent = "100%";
  }
  renderCalendar();
});

// === KHỞI TẠO ===
buildUploadGrid();
renderCalendar();
