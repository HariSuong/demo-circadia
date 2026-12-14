export const BUSINESS_MODELS = [
  "Spa",
  "Clinic / Phòng khám",
  "Thẩm mỹ viện",
  "Khác",
] as const;

export const TECHNOLOGIES = [
  "Chemical Peel – Công nghệ Peel hóa học",
  "Enzyme Exfoliation – Công nghệ tẩy tế bào chết Enzyme",
  "Firming Peptide – Công nghệ nâng cơ, mờ nếp nhăn",
  "Oxygen Rx – Công nghệ thanh lọc, tái tạo da",
] as const;

export interface RegistrationPayload {
  fullName: string;
  phone: string;
  businessModel: string;
  province: string;
  technologies: string[];
}

export type RegistrationField = "fullName" | "phone" | "businessModel" | "province";
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

const VN_PHONE_REGEX = /^0(3|5|7|8|9)\d{8}$/;

/** Strip common separators from a phone number before validation or submission. */
export function normalizePhone(phone: string): string {
  return phone.replace(/[\s.-]/g, "").trim();
}

/** Validate a 10-digit Vietnamese mobile phone number. */
export function isValidVietnamesePhone(phone: string): boolean {
  return VN_PHONE_REGEX.test(normalizePhone(phone));
}

/** Validate registration fields and return a map of field-level error messages. */
export function validateRegistration(
  data: Partial<RegistrationPayload>
): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (!data.fullName || !data.fullName.trim()) {
    errors.fullName = "Vui lòng nhập họ và tên.";
  }

  const rawPhone = data.phone?.trim() ?? "";
  if (!rawPhone) {
    errors.phone = "Vui lòng nhập số điện thoại liên hệ.";
  } else if (!isValidVietnamesePhone(rawPhone)) {
    errors.phone =
      "Số điện thoại không hợp lệ. Vui lòng nhập đúng 10 số Việt Nam (VD: 0912345678).";
  }

  if (!data.businessModel || !data.businessModel.trim()) {
    errors.businessModel = "Vui lòng chọn mô hình kinh doanh.";
  }

  if (!data.province || !data.province.trim()) {
    errors.province = "Vui lòng chọn tỉnh / thành phố.";
  }

  return errors;
}
