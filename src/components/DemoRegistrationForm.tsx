"use client";

import { useId, useRef, useState } from "react";
import { ProvinceCombobox } from "@/components/ProvinceCombobox";
import {
  BUSINESS_MODELS,
  normalizePhone,
  type RegistrationErrors,
  type RegistrationField,
  TECHNOLOGIES,
  validateRegistration,
} from "@/lib/registration";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const DEFAULT_BUSINESS_MODEL = BUSINESS_MODELS[0];

export function DemoRegistrationForm() {
  const formId = useId();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessModel, setBusinessModel] = useState<string>(DEFAULT_BUSINESS_MODEL);
  const [province, setProvince] = useState("");
  const [technologies, setTechnologies] = useState<string[]>([]);

  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedPhone, setSubmittedPhone] = useState("");

  const fullNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const provinceRef = useRef<HTMLInputElement>(null);

  function clearFieldError(field: RegistrationField) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (submitError) setSubmitError(null);
  }

  function handleTechnologyToggle(tech: string) {
    setTechnologies((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  }

  function focusFirstError(validationErrors: RegistrationErrors) {
    if (validationErrors.fullName) {
      fullNameRef.current?.focus();
    } else if (validationErrors.phone) {
      phoneRef.current?.focus();
    } else if (validationErrors.province) {
      provinceRef.current?.focus();
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const payload = {
      fullName,
      phone,
      businessModel,
      province,
      technologies,
    };

    const validationErrors = validateRegistration(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      focusFirstError(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: RegistrationErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
          focusFirstError(data.fieldErrors);
        }
        setSubmitError(
          data.error || "Không thể gửi thông tin đăng ký. Vui lòng thử lại sau."
        );
        return;
      }

      if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", "Lead");
      }

      setSubmittedPhone(normalizePhone(phone));
      setIsSuccess(true);
    } catch {
      setSubmitError(
        "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setFullName("");
    setPhone("");
    setBusinessModel(DEFAULT_BUSINESS_MODEL);
    setProvince("");
    setTechnologies([]);
    setErrors({});
    setSubmitError(null);
    setSubmittedPhone("");
    setIsSuccess(false);
  }

  if (isSuccess) {
    return (
      <div className="py-6 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <svg
            className="h-9 w-9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-[#1B365D]">
          Đăng ký tham gia Demo thành công!
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#475569] sm:text-base">
          Cảm ơn bạn đã đăng ký trải nghiệm Demo sản phẩm dược mỹ phẩm{" "}
          <span className="font-semibold text-[#1B365D]">Circadia Việt Nam</span>.
          Chuyên viên của chúng tôi sẽ sớm liên hệ qua số điện thoại{" "}
          <span className="font-semibold text-slate-900">{submittedPhone}</span>{" "}
          để xác nhận lịch hẹn phù hợp.
        </p>

        <div className="mt-8">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#1B365D]/20 bg-[#1B365D]/5 px-6 py-3 text-sm font-semibold text-[#1B365D] transition-colors hover:bg-[#1B365D]/10 focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          >
            Đăng ký thêm
          </button>
        </div>
      </div>
    );
  }

  const fullNameId = `${formId}-fullName`;
  const phoneId = `${formId}-phone`;
  const provinceId = `${formId}-province`;

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#1B365D] sm:text-[28px]">
          ĐĂNG KÝ THAM GIA DEMO
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-[15px]">
          Vui lòng để lại thông tin, đội ngũ Circadia Việt Nam sẽ liên hệ xác nhận
          và tư vấn lịch trải nghiệm phù hợp.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {/* 1. Họ và tên */}
        <div>
          <label
            htmlFor={fullNameId}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Họ và tên <span className="text-red-600">*</span>
          </label>
          <input
            ref={fullNameRef}
            id={fullNameId}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
            placeholder="Nhập họ và tên"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${fullNameId}-error` : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.fullName
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                : "border-slate-300 focus:border-[#1B365D] focus:ring-[#1B365D]/15"
            }`}
          />
          {errors.fullName && (
            <p
              id={`${fullNameId}-error`}
              role="alert"
              className="mt-1.5 text-sm text-red-600"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        {/* 2. Số điện thoại */}
        <div>
          <label
            htmlFor={phoneId}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Số điện thoại <span className="text-red-600">*</span>
          </label>
          <input
            ref={phoneRef}
            id={phoneId}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError("phone");
            }}
            placeholder="Nhập số điện thoại liên hệ"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.phone
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                : "border-slate-300 focus:border-[#1B365D] focus:ring-[#1B365D]/15"
            }`}
          />
          {errors.phone && (
            <p
              id={`${phoneId}-error`}
              role="alert"
              className="mt-1.5 text-sm text-red-600"
            >
              {errors.phone}
            </p>
          )}
        </div>

        {/* 3. Mô hình kinh doanh */}
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-slate-800">
            Mô hình kinh doanh <span className="text-red-600">*</span>
          </legend>
          <div className="space-y-2.5">
            {BUSINESS_MODELS.map((model) => {
              const isSelected = businessModel === model;
              return (
                <label
                  key={model}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors ${
                    isSelected
                      ? "border-[#1B365D] bg-[#1B365D]/[0.04] font-medium text-[#1B365D]"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="businessModel"
                    value={model}
                    checked={isSelected}
                    onChange={(e) => {
                      setBusinessModel(e.target.value);
                      clearFieldError("businessModel");
                    }}
                    className="h-4 w-4 shrink-0 accent-[#1B365D]"
                  />
                  <span>{model}</span>
                </label>
              );
            })}
          </div>
          {errors.businessModel && (
            <p role="alert" className="mt-1.5 text-sm text-red-600">
              {errors.businessModel}
            </p>
          )}
        </fieldset>

        {/* 4. Tỉnh / Thành phố */}
        <div>
          <label
            htmlFor={provinceId}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Tỉnh / Thành phố <span className="text-red-600">*</span>
          </label>
          <ProvinceCombobox
            id={provinceId}
            name="province"
            value={province}
            onChange={(selected) => {
              setProvince(selected);
              clearFieldError("province");
            }}
            hasError={Boolean(errors.province)}
            errorId={errors.province ? `${provinceId}-error` : undefined}
            placeholder="Ví dụ: TP. Hồ Chí Minh"
            inputRef={provinceRef}
          />
          {errors.province && (
            <p
              id={`${provinceId}-error`}
              role="alert"
              className="mt-1.5 text-sm text-red-600"
            >
              {errors.province}
            </p>
          )}
        </div>

        {/* 5. Công nghệ bạn quan tâm */}
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-slate-800">
            Công nghệ bạn quan tâm
          </legend>
          <div className="space-y-2.5">
            {TECHNOLOGIES.map((tech) => {
              const isChecked = technologies.includes(tech);
              return (
                <label
                  key={tech}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors sm:items-center ${
                    isChecked
                      ? "border-[#1B365D] bg-[#1B365D]/[0.04] font-medium text-[#1B365D]"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="technologies"
                    value={tech}
                    checked={isChecked}
                    onChange={() => handleTechnologyToggle(tech)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1B365D] sm:mt-0"
                  />
                  <span>{tech}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {submitError}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#1B365D] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#142947] active:bg-[#0f2038] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="h-5 w-5 animate-spin text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Đang gửi thông tin...</span>
              </>
            ) : (
              "GỬI THÔNG TIN ĐĂNG KÝ"
            )}
          </button>

          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500 sm:text-[13px]">
            Thông tin của bạn được bảo mật và sử dụng để liên hệ xác nhận lịch
            demo.
          </p>
        </div>
      </form>
    </div>
  );
}
