import React, { useState } from 'react';

interface MathInputProps {
  onSubmit: (problem: string) => void;
  isLoading: boolean;
}

export const MathInput: React.FC<MathInputProps> = ({ onSubmit, isLoading }) => {
  const [inputValue, setInputValue] = useState('Prove that the sum of two odd integers is even.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSubmit(inputValue);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="math-problem" className="block text-lg font-medium text-light mb-2">
        Enter Your Math Problem
      </label>
      <textarea
        id="math-problem"
        rows={4}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition"
        placeholder="e.g., Prove that √2 is irrational."
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading}
        className="mt-4 w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-secondary focus:ring-primary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          'Solve & Verify'
        )}
      </button>
    </form>
  );
};