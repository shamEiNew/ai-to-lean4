import React from 'react';
import { SolutionStep, VerificationStatus } from '../types';
import { CheckCircleIcon, XCircleIcon, ClockIcon, SpinnerIcon, DocumentTextIcon } from './icons';

interface SolutionDisplayProps {
  steps: SolutionStep[];
  isLoading: boolean;
}

const getStatusIcon = (status: VerificationStatus) => {
  switch (status) {
    case VerificationStatus.VERIFIED:
      return <CheckCircleIcon className="w-6 h-6 text-green-500" />;
    case VerificationStatus.UNVERIFIED:
      return <XCircleIcon className="w-6 h-6 text-red-500" />;
    case VerificationStatus.VERIFYING:
      return <SpinnerIcon className="w-6 h-6 text-blue-500" />;
    case VerificationStatus.PENDING:
      return <ClockIcon className="w-6 h-6 text-gray-400" />;
    default:
      return null;
  }
};

const getStatusBorderColor = (status: VerificationStatus) => {
    switch (status) {
      case VerificationStatus.VERIFIED:
        return 'border-green-500/50';
      case VerificationStatus.UNVERIFIED:
        return 'border-red-500/50';
      case VerificationStatus.VERIFYING:
        return 'border-blue-500/50 animate-pulse';
      case VerificationStatus.PENDING:
        return 'border-gray-600';
      default:
        return 'border-gray-600';
    }
  };

export const SolutionDisplay: React.FC<SolutionDisplayProps> = ({ steps, isLoading }) => {
  if (isLoading && steps.length === 0) {
    return (
      <div className="text-center p-8 bg-dark-secondary rounded-lg shadow">
        <SpinnerIcon className="w-12 h-12 text-primary mx-auto mb-4" />
        <p className="text-lg font-medium">Generating initial solution...</p>
        <p className="text-text-muted">Please wait while the AI formulates the steps.</p>
      </div>
    );
  }
    
  if (steps.length === 0) {
    return (
      <div className="text-center p-8 bg-dark-secondary rounded-lg shadow">
          <DocumentTextIcon className="w-12 h-12 text-gray-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-light">Awaiting Problem</h3>
        <p className="mt-2 text-text-muted">Your solution and its verification will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-light">Solution & Verification</h2>
      {steps.map((step) => (
        <div key={step.id} className={`p-4 rounded-lg shadow-md transition-all duration-300 bg-dark-secondary border-l-4 ${getStatusBorderColor(step.status)}`}>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 pt-1">
              {getStatusIcon(step.status)}
            </div>
            <div className="flex-1">
              <p className="font-mono text-sm text-text-muted">STEP {step.id + 1}</p>
              <p className="text-light text-lg mb-3">{step.text}</p>
              
              {step.comment && (
                <div className="mt-2 p-3 bg-gray-900 rounded-md text-sm">
                  <p className="font-semibold text-text-muted">Verifier's Comment:</p>
                  <p className="text-light italic">"{step.comment}"</p>
                </div>
              )}

              {step.leanCode && (
                 <div className="mt-3">
                    <p className="text-sm font-semibold text-text-muted mb-1">Lean4 Translation:</p>
                    <pre className="bg-gray-900/50 p-3 rounded-md overflow-x-auto">
                        <code className="font-mono text-xs text-secondary">
                            {step.leanCode}
                        </code>
                    </pre>
                 </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};