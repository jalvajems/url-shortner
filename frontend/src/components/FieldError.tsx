import React from 'react';

interface FieldErrorProps {
  id?: string;
  message?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({ id, message }) => {
  if (!message) {
    return null;
  }

  return (
    <div
      id={id}
      role="alert"
      className="mb-2 px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
    >
      {message}
    </div>
  );
};
