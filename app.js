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
// [ngày âm của ngày 1 dương, tổng ngày trong tháng]
const lunarStart = [
  [24, 31],  // T1
  [1, 28],   // T2
  [2, 31],   // T3
  [3, 30],   // T4
  [4, 31],   // T5
  [5, 30],   // T6
  [6, 31],   // T7
  [7, 31],   // T8
  [8, 30],   // T9
  [9, 31],   // T10
  [10, 30],  // T11
  [10, 31]   // T12
];

// Lưu ảnh cho từng tháng
let monthPhotos = {};

// Tạo giao diện tải ảnh cho từng tháng
function buildUploadGrid() {
  uploadGrid.innerHTML = "";
  for (let m = 0; m < 12; m++) {
    const div = document.createElement("div");
    div.className = "month-upload-item";
    div.innerHTML = `
      <label>${monthNames[m]}</label>
      <input type="file" accept="image/*" data-month="${m}" class="month-input">
    `;
    uploadGrid.appendChild(div);
  }

  // Lắng nghe sự kiện tải ảnh
  document.querySelectorAll(".month-input").forEach(input => {
    input.addEventListener("change", function () {
      const m = parseInt(this.dataset.month);
      const file = this.files[0];
      if (file) {
        monthPhotos[m] = URL.createObjectURL(file);
        renderCalendar();
      }
    });
  });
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
    const monthNumber = m + 1;
    const firstDayOfWeek = new Date(2027, m, 1).getDay();
    const totalDays = lunarStart[m][1];
    const photoSrc = monthPhotos[m] || "";

    const monthDiv = document.createElement("div");
    monthDiv.className = "month";

    let html = "";
    
    // Ảnh phía trên — to và chiếm nhiều không gian
    if (photoSrc) {
      html += `<img class="month-photo" src="${photoSrc}" alt="${monthNames[m]}">`;
    } else {
      html += `<div class="month-photo" style="display:flex;align-items:center;justify-content:center;color:#aaa;font-size:14px;">Thêm ảnh cho ${monthNames[m]}</div>`;
    }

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

    // Tạo từng ngày — CHỈ HIỂN THỊ NGÀY DƯƠNG + NGÀY ÂM, KHÔNG CÓ TÊN LỄ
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
  monthPhotos = {};
  document.querySelectorAll(".month-input").forEach(input => input.value = "");
  renderCalendar();
});

// Khởi tạo
buildUploadGrid();
renderCalendar();
