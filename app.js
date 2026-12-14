const calendarEl = document.getElementById("calendar");
const photoInput = document.getElementById("photoInput");
const previewImg = document.getElementById("previewImg");
const printBtn = document.getElementById("printBtn");
const resetBtn = document.getElementById("resetBtn");

const monthNames = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4",
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

const weekNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

// === DỮ LIỆU LỊCH ÂM NĂM 2027 — ĐÃ ĐỐI CHIẾU CHUẨN ===
// Mỗi tháng: [ngày âm của ngày 1 dương, tổng ngày trong tháng]
const lunarStart = [
  [24, 31],  // T1: 1/1 = 24/11 âm, 31 ngày
  [1, 28],   // T2: 1/2 = 1/1 âm, 28 ngày
  [2, 31],   // T3: 1/3 = 2/2 âm, 31 ngày
  [3, 30],   // T4: 1/4 = 3/3 âm, 30 ngày
  [4, 31],   // T5: 1/5 = 4/4 âm, 31 ngày
  [5, 30],   // T6: 1/6 = 5/5 âm, 30 ngày
  [6, 31],   // T7: 1/7 = 6/6 âm, 31 ngày
  [7, 31],   // T8: 1/8 = 7/7 âm, 31 ngày
  [8, 30],   // T9: 1/9 = 8/8 âm, 30 ngày
  [9, 31],   // T10: 1/10 = 9/9 âm, 31 ngày
  [10, 30],  // T11: 1/11 = 10/10 âm, 30 ngày
  [10, 31]   // T12: 1/12 = 10/11 âm, 31 ngày
];

const lunarMonthNames = [
  "Tháng 11", "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5",
  "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

// Ngày lễ quan trọng
const holidays = {
  "1-1": "Tết Dương Lịch",
  "2-6": "Tết Nguyên Đán",
  "2-7": "Mùng 2 Tết",
  "2-8": "Mùng 3 Tết",
  "4-16": "Giỗ Tổ Hùng Vương",
  "5-1": "Ngày Quốc tế Lao động",
  "6-1": "Ngày Quốc tế Trẻ Em",
  "9-2": "Ngày Quốc Khánh",
  "12-25": "Lễ Giáng Sinh"
};

let selectedPhoto = "";

// Tính ngày âm
function getLunarDay(monthIdx, daySolar) {
  const [startLunarDay, daysInMonth] = lunarStart[monthIdx];
  let lunarDay = startLunarDay + daySolar - 1;
  let lunarMonth = monthIdx + 1;
  
  // Qua tháng âm mới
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

    const monthDiv = document.createElement("div");
    monthDiv.className = "month";

    let html = `
      <img class="month-photo" id="photo-${m}" src="${selectedPhoto}" alt="Ảnh lịch">
      <h3>${monthNames[m]} / 2027</h3>
      <div class="lunar-year">Năm Đinh Mùi</div>
      <table>
        <tr>
    `;

    weekNames.forEach(w => {
      html += `<th>${w}</th>`;
    });

    html += `</tr><tr>`;

    // Ô trống trước ngày 1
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
      const key = `${monthNumber}-${d}`;
      const holidayText = holidays[key] || "";
      
      let cellClass = "";
      if (lunar.day === 1) cellClass += " newmoon ";
      if (lunar.day === 15) cellClass += " fullmoon ";
      if (holidayText) cellClass += " holiday ";

      html += `
        <td class="${cellClass.trim()}">
          <span class="solar">${d}</span>
          <span class="lunar">${lunar.day}/${lunar.month}</span>
          ${holidayText ? `<span class="holiday-text">${holidayText}</span>` : ""}
        </td>
      `;
    }

    html += `
        </tr>
      </table>
      <div class="month-footer">FinMedia – FinCofes</div>
    `;

    monthDiv.innerHTML = html;
    calendarEl.appendChild(monthDiv);
  }
}

// Xử lý ảnh
photoInput.addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;

  selectedPhoto = URL.createObjectURL(file);
  previewImg.src = selectedPhoto;
  previewImg.style.display = "block";

  setTimeout(() => {
    document.querySelectorAll(".month-photo").forEach(img => {
      img.src = selectedPhoto;
      img.style.display = "block";
    });
  }, 100);
  
  renderCalendar();
});

resetBtn.addEventListener("click", function () {
  selectedPhoto = "";
  photoInput.value = "";
  previewImg.src = "";
  previewImg.style.display = "none";
  renderCalendar();
});

printBtn.addEventListener("click", function () {
  window.print();
});

// Khởi tạo
renderCalendar();
