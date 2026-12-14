import { getLunarDate } from "https://cdn.jsdelivr.net/npm/@dqcai/vn-lunar@1.0.1/+esm";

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

// Mốc đã đối chiếu: tham khảo
const important = {
  "1-1": "Tết Dương",
  "2-6": "Mùng 1 Tết",
  "4-16": "Giỗ Tổ Hùng Vương",
  "9-2": "Quốc khánh",
  "9-15": "Trung Thu",
  "10-20": "Phụ nữ VN",
  "11-20": "Nhà giáo VN",
  "12-22": "Quân đội",
  "12-25": "Giáng Sinh"
};

let selectedPhoto = "";

function pad(n) {
  return n < 10 ? "0" + n : n;
}

function getLunarSafe(day, month) {
  try {
    const result = getLunarDate(new Date(2027, month, day));
    return result;
  } catch (e) {
    return null;
  }
}

function renderCalendar() {
  calendarEl.innerHTML = "";

  for (let m = 0; m < 12; m++) {
    const monthNumber = m + 1;
    const firstDay = new Date(2027, m, 1).getDay();
    const totalDays = new Date(2027, m + 1, 0).getDate();

    const monthDiv = document.createElement("div");
    monthDiv.className = "month";

    let html = `
      <img class="month-photo" src="${selectedPhoto}" alt="Ảnh lịch">
      <h3>${monthNames[m]} / 2027</h3>
      <div class="lunar-year">Năm Đinh Mùi</div>
      <table>
        <tr>
    `;

    weekNames.forEach(w => {
      html += `<th>${w}</th>`;
    });

    html += `</tr><tr>`;

    for (let i = 0; i < firstDay; i++) {
      html += `<td></td>`;
    }

    for (let d = 1; d <= totalDays; d++) {
      const cellIndex = firstDay + d - 1;
      if (cellIndex % 7 === 0 && d !== 1) {
        html += `</tr><tr>`;
      }

      const lunar = getLunarSafe(d, m);
      const key = `${monthNumber}-${d}`;
      const label = important[key] || "";

      let lunarText = "";
      let cellClass = "";

      if (lunar) {
        lunarText = `${lunar.date}/${lunar.month}`;
        if (lunar.date === 1) cellClass += " tet";
        if (lunar.date === 15) cellClass += " fullmoon";
      }

      if (label) cellClass += " holiday";

      html += `
        <td class="${cellClass}">
          <span class="solar">${d}</span>
          <span class="lunar">${lunarText}</span>
          ${label ? `<span class="lunar">${label}</span>` : ""}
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

photoInput.addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;

  selectedPhoto = URL.createObjectURL(file);
  previewImg.src = selectedPhoto;
  previewImg.style.display = "block";

  document.querySelectorAll(".month-photo").forEach(img => {
    img.src = selectedPhoto;
    img.style.display = "block";
  });
});

resetBtn.addEventListener("click", function () {
  selectedPhoto = "";
  photoInput.value = "";
  previewImg.src = "";
  previewImg.style.display = "none";
  document.querySelectorAll(".month-photo").forEach(img => {
    img.src = "";
    img.style.display = "none";
  });
});

printBtn.addEventListener("click", function () {
  window.print();
});

renderCalendar();
