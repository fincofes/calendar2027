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

// Lưu ảnh & tỷ lệ zoom cho từng tháng
let monthData = {};

// Khởi tạo dữ liệu 12 tháng
for (let m = 0; m < 12; m++) {
  monthData[m] = {
    image: null,
    scale: 1.0
  };
}

// Tạo giao diện tải ảnh + thanh trượt điều chỉnh kích thước
function buildUploadGrid() {
  uploadGrid.innerHTML = "";
  for (let m = 0; m < 12; m++) {
    const div = document.createElement("div");
    div.className = "month-upload-item";
    div.innerHTML = `
      <label>${monthNames[m]}</label>
      <input type="file" accept="image/*" data-month="${m}" class="month-input">
      <div class="range-label">Kích thước ảnh</div>
      <input type="range" min="100" max="300" value="100" data-month="${m}" class="scale-slider">
      <div class="range-label" id="scaleValue-${m}">100%</div>
    `;
    uploadGrid.appendChild(div);
  }

  // Xử lý tải ảnh
  document.querySelectorAll(".month-input").forEach(input => {
    input.addEventListener("change", function () {
      const m = parseInt(this.dataset.month);
      const file = this.files[0];
      if (file) {
        monthData[m].image = URL.createObjectURL(file);
        renderCalendar();
      }
    });
  });

  // Xử lý thanh trượt điều chỉnh kích thước
  document.querySelectorAll(".scale-slider").forEach(slider => {
    slider.addEventListener("input", function () {
      const m = parseInt(this.dataset.month);
      const value = parseInt(this.value);
      monthData[m].scale = value / 100;
      document.getElementById(`scaleValue-${m}`).textContent = value + "%";
      updatePhotoScale(m);
    });
  });
}

// Cập nhật tỷ lệ ảnh ngay lập tức
function updatePhotoScale(monthIdx) {
  const img = document.querySelector(`.month-photo[data-month="${monthIdx}"]`);
  if (img) {
    img.style.transform = `scale(${monthData[monthIdx].scale})`;
  }
}

// Tính ngày âm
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

function renderCalendar() {
  calendarEl.innerHTML = "";

  for (let m = 0; m < 12; m++) {
    const firstDayOfWeek = new Date(2027, m, 1).getDay();
    const totalDays = lunarStart[m][1];
    const data = monthData[m];

    const monthDiv = document.createElement("div");
    monthDiv.className = "month";

    let html = "";
    
    // Khung ảnh với scale điều chỉnh được
    html += `<div class="month-photo-container">`;
    if (data.image) {
      html += `<img class="month-photo" data-month="${m}" src="${data.image}" alt="${monthNames[m]}" style="transform: scale(${data.scale});">`;
    } else {
      html += `<div class="month-photo-placeholder">Thêm ảnh cho ${monthNames[m]}</div>`;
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
    for (let d = 1; d <= totalDays; d++) {
      const cellPos = firstDayOfWeek + d - 1;
      if (cellPos % 7 === 0 && d !== 1) {
        html += `</tr><tr>`;
      }

      const lunar = getLunarDay(m, d);
      
      let cellClass = "";
      if (lunar.day === 1) cellClass = "newmoon";
      if (lunar.day === 15) cellClass = "fullmoon";

      html += `
        <td class="${cellClass}">
          <span class="solar">${d}</span>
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
  }
}

// Nút in
printBtn.addEventListener("click", function () {
  window.print();
});

// Nút xóa tất cả ảnh
resetAllBtn.addEventListener("click", function () {
  for (let m = 0; m < 12; m++) {
    monthData[m].image = null;
    monthData[m].scale = 1.0;
    document.querySelector(`.scale-slider[data-month="${m}"]`).value = 100;
    document.getElementById(`scaleValue-${m}`).textContent = "100%";
  }
  renderCalendar();
});

// Khởi tạo
buildUploadGrid();
renderCalendar();
