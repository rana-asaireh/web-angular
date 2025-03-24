export function generateReferenceCheckAnswer({
	formValue,
}: {
	formValue: { referrer_name: string; referrer_email: string }[];
}) {
	return formValue.map(
		({
			referrer_name,
			referrer_email,
			referrer_feedback,
		}: {
			referrer_name: string;
			referrer_email: string;
			referrer_feedback?: string;
		}) => `${referrer_name},${referrer_email}${referrer_feedback ? `,${referrer_feedback}` : ''}`,
	);
}
