import React from "react";
import "./CommonModal.css";

// Extended FormField interface to allow custom rendering
interface BaseFormField {
  label: string;
  name: string;
  value: string | number | boolean | Date | null;
  type?: "text" | "email" | "password" | "select" | "textarea";
  options?: Array<{ label: string; value: string }>;
  disabled?: boolean;
  error?: string;
}

interface CustomRendererField extends BaseFormField {
  customRenderer: (field: FormField) => React.ReactNode;
}

// Union type to allow either standard or custom-rendered fields
export type FormField = BaseFormField | CustomRendererField;

interface CommonModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (e: React.FormEvent) => void;
  submitText?: string;
  disableSubmit?: boolean;
  children?: React.ReactNode; // fallback
  fields?: FormField[];
  onFieldChange: (name: string, value: any) => void;
}

const CommonModal: React.FC<CommonModalProps> = ({
  title,
  isOpen,
  onClose,
  onSubmit,
  submitText = "Submit",
  disableSubmit = false,
  children,
  fields,
  onFieldChange,
}) => {
  if (!isOpen) return null;

  const handleChange = (
    name: string,
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    onFieldChange(name, e.target.value);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="modal-body">
            {fields?.map((field) => (
              <div key={field.name} className="form-group">
                <label>{field.label}</label>

                {/* Check if it has a custom renderer */}
                {"customRenderer" in field ? (
                  field.customRenderer(field)
                ) : field.type === "select" ? (
                  <select
                    value={field.value as string}
                    onChange={(e) => handleChange(field.name, e)}
                    disabled={field.disabled}
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    value={field.value as string}
                    onChange={(e) => handleChange(field.name, e)}
                    disabled={field.disabled}
                    style={{
                      borderColor: field.error ? "red" : undefined,
                      backgroundColor: field.error ? "#fff0f0" : undefined,
                    }}
                  />
                ) : (
                  <input
                    type={field.type || "text"}
                    value={field.value as string}
                    onChange={(e) => handleChange(field.name, e)}
                    disabled={field.disabled}
                    style={{
                      borderColor: field.error ? "red" : undefined,
                      backgroundColor: field.error ? "#fff0f0" : undefined,
                    }}
                  />
                )}

                {/* Show error message */}
                {field.error && <div className="form-error">{field.error}</div>}
              </div>
            ))}

            {/* Fallback: render custom JSX if fields are not passed */}
            {!fields && children && <div className="modal-body">{children}</div>}
          </div>

          {onSubmit && (
            <div className="modal-footer">
              <button type="submit" disabled={disableSubmit}>
                {submitText}
              </button>
              <button type="button" onClick={onClose}>
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CommonModal;