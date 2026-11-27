export const Field: React.FC<{ label: string; htmlFor: string; required?: boolean; children: React.ReactNode }> = ({
  label,
  htmlFor,
  required,
  children,
}) => (
  <div>
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);
