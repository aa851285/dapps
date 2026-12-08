
import { FaExclamationCircle } from "react-icons/fa";

export const inputStyles = `
  w-full rounded-xl border border-white/10
  bg-white/[0.045] px-4 py-3.5
  text-sm text-white
  placeholder:text-gray-500
  outline-none transition-all duration-200
  focus:border-brand focus:bg-white/[0.065]
  focus:ring-2 focus:ring-brand/10
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

export default function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  maxLength,
  hint,
  error,
  children,
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-gray-200"
      >
        {label}

        {required && (
          <span className="ml-1 text-brand">*</span>
        )}
      </label>

      {children || (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${name}-error` : undefined
          }
          className={`${inputStyles} ${
            error ? "border-red-500/70" : ""
          }`}
        />
      )}

      {hint && !error && (
        <p className="text-xs leading-5 text-gray-500">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${name}-error`}
          role="alert"
          className="flex items-center gap-2 text-xs text-red-300"
        >
          <FaExclamationCircle />
          {error}
        </p>
      )}
    </div>
  );
}
