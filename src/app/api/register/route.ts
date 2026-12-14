import {
  normalizePhone,
  type RegistrationPayload,
  validateRegistration,
} from "@/lib/registration";

export async function POST(request: Request) {
  let body: Partial<RegistrationPayload>;

  try {
    body = (await request.json()) as Partial<RegistrationPayload>;
  } catch {
    return Response.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  const fieldErrors = validateRegistration(body);
  if (Object.keys(fieldErrors).length > 0) {
    return Response.json(
      {
        error: "Vui lòng kiểm tra lại thông tin đăng ký.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("Missing GOOGLE_SHEET_WEBHOOK_URL environment variable.");
    return Response.json(
      {
        error:
          "Hệ thống chưa được cấu hình kết nối dữ liệu. Vui lòng thử lại sau.",
      },
      { status: 500 }
    );
  }

  const payload: RegistrationPayload = {
    fullName: body.fullName!.trim(),
    phone: normalizePhone(body.phone!),
    businessModel: body.businessModel!.trim(),
    province: body.province!.trim(),
    technologies: Array.isArray(body.technologies)
      ? body.technologies.filter((item): item is string => typeof item === "string")
      : [],
  };

  try {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!webhookResponse.ok) {
      console.error(
        `Google Sheet webhook failed with status ${webhookResponse.status}`
      );
      return Response.json(
        {
          error:
            "Không thể ghi nhận thông tin đăng ký lúc này. Vui lòng thử lại sau.",
        },
        { status: 500 }
      );
    }

    return Response.json(
      {
        success: true,
        message: "Đăng ký tham gia Demo thành công.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to call Google Sheet webhook:", error);
    return Response.json(
      {
        error:
          "Đã xảy ra lỗi kết nối khi gửi thông tin. Vui lòng thử lại sau.",
      },
      { status: 500 }
    );
  }
}
