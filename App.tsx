import React, { useState, useCallback } from 'react';
import { MathInput } from './components/MathInput';
import { SolutionDisplay } from './components/SolutionDisplay';
import { SolutionStep, VerificationStatus } from './types';
import { generateSolution, verifyStep } from './services/geminiService';
import { GithubIcon } from './components/icons';

const App: React.FC = () => {
  const [solutionSteps, setSolutionSteps] = useState<SolutionStep[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runVerification = useCallback(async (problem: string, steps: SolutionStep[]) => {
    const verifiedSteps = [...steps];
    const precedingSteps: string[] = [];

    for (let i = 0; i < verifiedSteps.length; i++) {
      const currentStep = verifiedSteps[i];
      
      // Update status to 'verifying'
      setSolutionSteps(prevSteps => {
        const newSteps = [...prevSteps];
        newSteps[i] = { ...newSteps[i], status: VerificationStatus.VERIFYING };
        return newSteps;
      });

      try {
        const result = await verifyStep(problem, precedingSteps, currentStep.text);
        verifiedSteps[i] = {
          ...currentStep,
          status: result.verified ? VerificationStatus.VERIFIED : VerificationStatus.UNVERIFIED,
          comment: result.comment,
          leanCode: result.leanCode,
        };
        precedingSteps.push(currentStep.text);
      } catch (e) {
         verifiedSteps[i] = {
          ...currentStep,
          status: VerificationStatus.UNVERIFIED,
          comment: 'Verification failed due to an error.',
          leanCode: 'error translating step;',
        };
        console.error('Verification error:', e);
         // Stop further verification on error
        setSolutionSteps(verifiedSteps);
        return;
      }

      setSolutionSteps([...verifiedSteps]);
    }
  }, []);

  const handleSolve = async (problem: string) => {
    setIsLoading(true);
    setError(null);
    setSolutionSteps([]);

    try {
      const stepsText = await generateSolution(problem);
      const initialSteps: SolutionStep[] = stepsText.map((text, index) => ({
        id: index,
        text,
        status: VerificationStatus.PENDING,
        comment: '',
        leanCode: '',
      }));
      setSolutionSteps(initialSteps);
      await runVerification(problem, initialSteps);
    } catch (e: any) {
      console.error(e);
      setError(`Failed to generate solution. ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        
        <header className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-secondary mb-2">
            AI to LEAN4
          </h1>
          <p className="text-lg text-text-muted">
            Enter a math problem, and our AI will generate a step-by-step proof, then verify each step by translating it to <span className="font-bold text-secondary">Lean4</span>.
          </p>
        </header>

        <main>
          <div className="bg-dark-secondary shadow-lg rounded-xl p-6 mb-8">
            <MathInput onSubmit={handleSolve} isLoading={isLoading} />
          </div>
          
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <SolutionDisplay steps={solutionSteps} isLoading={isLoading} />
        </main>
        
        <footer className="text-center mt-12 text-text-muted">
          <p>Powered by Gemini API</p>
          <a href="https://github.com/google/generative-ai-docs" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-primary transition-colors">
            <GithubIcon className="w-5 h-5" />
            <span>View Source on GitHub</span>
          </a>
        </footer>
      </div>
    </div>
  );
};

export default App;