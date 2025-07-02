export function correctPrecision(result: number) {
	const epsilon = 1e-10; // Small number to handle precision issues
	const roundedResult = Math.round(result);
	return Math.abs(result - roundedResult) < epsilon ? roundedResult : result;
}

export const convertEvaluationScoreFrom100 = ({ score, toScale }: { score: number; toScale: number }): number => {
	return Number(((score / 100) * toScale).toFixed(2));
};
