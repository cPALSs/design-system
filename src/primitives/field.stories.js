export default {
  title: "Primitives/Field",
};

const COPY = {
  en: {
    orgLabel: "Organization or business name",
    orgPlaceholder: "Little Saigon Community Kitchen",
    orgHint: "Shown publicly on the festival map and vendor list.",
    loadLabel: "Preferred load-in day",
    optNone: "Choose a day",
    optFri: "Friday afternoon (setup)",
    optSat: "Saturday morning (6:30 AM)",
    phoneLabel: "Day-of mobile phone",
    phoneErr: "Enter a 10-digit mobile number for day-of dispatch.",
    clubLegend: "Volunteering with a club or organization?",
    clubYes: "With a club or organization",
    clubNo: "No, on my own",
    rolesLegend: "What are you signing up for?",
    roleGeneral: "General volunteering",
    roleLion: "Lion dance performer",
    rolesHint: "Pick all that apply.",
    sectionYou: "About you",
  },
  vi: {
    orgLabel: "Tên tổ chức hoặc cơ sở kinh doanh",
    orgPlaceholder: "Bếp Cộng Đồng Little Saigon",
    orgHint: "Hiển thị công khai trên bản đồ và danh sách gian hàng lễ hội.",
    loadLabel: "Ngày dựng gian hàng mong muốn",
    optNone: "Chọn ngày",
    optFri: "Chiều thứ Sáu (chuẩn bị trước)",
    optSat: "Sáng thứ Bảy (6:30 sáng)",
    phoneLabel: "Số điện thoại di động ngày lễ hội",
    phoneErr: "Vui lòng nhập số điện thoại 10 chữ số để ban tổ chức liên lạc.",
    clubLegend: "Bạn tình nguyện cùng câu lạc bộ hoặc tổ chức?",
    clubYes: "Cùng câu lạc bộ hoặc tổ chức",
    clubNo: "Không, tôi đi một mình",
    rolesLegend: "Bạn đăng ký làm gì?",
    roleGeneral: "Tình nguyện viên chung",
    roleLion: "Biểu diễn múa lân",
    rolesHint: "Chọn tất cả mục phù hợp.",
    sectionYou: "Thông tin của bạn",
  },
};

export const FormFields = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <form style="max-width:30rem" onsubmit="return false">
        <div class="ls-field">
          <label class="ls-field-label" for="ls-org-name">${t.orgLabel}</label>
          <input class="ls-field-input" id="ls-org-name" type="text" placeholder="${t.orgPlaceholder}" />
          <p class="ls-field-hint">${t.orgHint}</p>
        </div>
        <div class="ls-field-row">
          <div class="ls-field">
            <label class="ls-field-label" for="ls-load-day">${t.loadLabel}</label>
            <select class="ls-field-select" id="ls-load-day">
              <option value="">${t.optNone}</option>
              <option>${t.optFri}</option>
              <option>${t.optSat}</option>
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-field-label" for="ls-phone">${t.phoneLabel}</label>
            <input class="ls-field-input" id="ls-phone" type="tel" aria-invalid="true" value="916-555" />
            <p class="ls-field-error">${t.phoneErr}</p>
          </div>
        </div>
      </form>
    `;
  },
};

export const Fieldset = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <form style="max-width:30rem" onsubmit="return false">
        <fieldset class="ls-fieldset">
          <legend class="ls-fieldset-legend">${t.clubLegend}</legend>
          <div class="ls-choice-list">
            <label class="ls-choice"><input type="radio" name="ls-club" checked /> <span>${t.clubYes}</span></label>
            <label class="ls-choice"><input type="radio" name="ls-club" /> <span>${t.clubNo}</span></label>
          </div>
        </fieldset>
        <fieldset class="ls-fieldset">
          <legend class="ls-fieldset-legend">${t.rolesLegend}</legend>
          <div class="ls-choice-list">
            <label class="ls-choice"><input type="checkbox" checked /> <span>${t.roleGeneral}</span></label>
            <label class="ls-choice"><input type="checkbox" /> <span>${t.roleLion}</span></label>
          </div>
          <p class="ls-field-hint">${t.rolesHint}</p>
        </fieldset>
        <hr class="ls-form-rule" />
        <p class="ls-field-label">${t.sectionYou}</p>
        <div class="ls-field">
          <label class="ls-field-label" for="ls-org-name-2">${t.orgLabel}</label>
          <input class="ls-field-input" id="ls-org-name-2" type="text" />
        </div>
      </form>
    `;
  },
};
