"use client";

import { useState } from "react";
import "./UserAccount.css";
import * as yup from "yup";
import { useRouter } from "next/navigation";

type FormValues = {
  username: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://nebiralbot.ir/api";

const initialValues: FormValues = {
  username: "",
  password: "",
  confirmPassword: "",
};

const schema = yup.object({
  username: yup
    .string()
    .trim()
    .required("نام کاربری را وارد کنید")
    .min(3, "نام کاربری باید حداقل ۳ کاراکتر باشد"),

  password: yup
    .string()
    .required("رمز عبور را وارد کنید")
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد"),

  confirmPassword: yup
    .string()
    .required("تکرار رمز عبور را وارد کنید")
    .oneOf([yup.ref("password")], "رمزهای عبور یکسان نیستند"),
});

export default function EnterAccount() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setServerError("");
    setSuccessMessage("");
  };

  const registerUser = async (username: string, password: string) => {
    const response = await fetch(`${API_URL}/chat/sign/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.username) {
        throw new Error("این نام کاربری قبلاً ثبت شده است.");
      }

      throw new Error(
        data.password?.[0] ||
          data.detail ||
          "ثبت‌نام انجام نشد."
      );
    }

    return data;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    setServerError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const validatedValues = await schema.validate(values, {
        abortEarly: false,
      });

      await registerUser(
        validatedValues.username,
        validatedValues.password
      );

      setValues(initialValues);
      setSuccessMessage("حساب کاربری شما با موفقیت ایجاد شد.");
      router.push("/");
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const formErrors: FormErrors = {};

        error.inner.forEach((item) => {
          const field = item.path as keyof FormValues;

          if (field && !formErrors[field]) {
            formErrors[field] = item.message;
          }
        });

        setErrors(formErrors);
      } else {
        setServerError(
          error instanceof Error
            ? error.message
            : "مشکلی پیش آمده، لطفاً دوباره تلاش کنید."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="user-account" dir="rtl">
      <div className="account-container">
        <div className="account-header">
          <h1>ایجاد حساب کاربری</h1>

          <p>
            برای ساخت حساب کاربری اطلاعات خود را وارد کنید.
          </p>
        </div>

        <form
          className="account-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-group">
            <label htmlFor="username">نام کاربری</label>

            <input
              id="username"
              name="username"
              type="text"
              placeholder="نام کاربری خود را وارد کنید"
              autoComplete="username"
              value={values.username}
              onChange={handleChange}
              disabled={loading}
            />

            {errors.username && (
              <span className="field-error">
                {errors.username}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">رمز عبور</label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="رمز عبور خود را وارد کنید"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              disabled={loading}
            />

            {errors.password && (
              <span className="field-error">
                {errors.password}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              تکرار رمز عبور
            </label>

            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="رمز عبور را مجدداً وارد کنید"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />

            {errors.confirmPassword && (
              <span className="field-error">
                {errors.confirmPassword}
              </span>
            )}
          </div>

          {serverError && (
            <div className="account-error">
              {serverError}
            </div>
          )}

          {successMessage && (
            <div className="account-success">
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            className="account-submit"
            disabled={loading}
          >
            {loading
              ? "لطفاً صبر کنید..."
              : "ایجاد حساب کاربری"}
          </button>
        </form>

        <div className="account-footer">
          <span>SECURE ACCOUNT ACCESS</span>
        </div>
      </div>
    </main>
  );
}