import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { SelectedDates } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-action-form.component';
import { dateToTimeZoneUTC } from './dates';
import { INTERVIEW_CHANNEL, INTERVIEW_DURATIONS_CUSTOM, INTERVIEW_TIME_TYPE } from '@shared/constants/stages';

export function getInterviewPayloadSlots(formValue: any, selectedDates?: SelectedDates): any {
	if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
		formValue.time.second = 0;
		return [
			{
				type: formValue.interviewChannel,
				duration:
					formValue.interviewDuration === INTERVIEW_DURATIONS_CUSTOM
						? formValue.customDuration
						: formValue.interviewDuration,
				time: dateToTimeZoneUTC(
					Date.UTC(
						formValue.date.year,
						formValue.date.month - 1,
						formValue.date.day,
						formValue.time.hour,
						formValue.time.minute,
						0,
					),
					formValue.timeZone,
				),
				timezone: formValue.timeZone,
				online_meetings:
					formValue.interviewChannel === INTERVIEW_CHANNEL.ONLINE
						? [
								{
									link: formValue.interviewId,
									passcode: formValue.interviewPassCode || '',
									type: formValue.meetingLinkType,
									access_token: formValue.access_token,
								},
						  ]
						: [],
				evaluation_form: formValue.evaluationForms,
				address: formValue.locationDropdown,
			},
		];
	} else if (selectedDates) {
		const slotsArray: any[] = [];
		Object.keys(selectedDates).forEach(selectedDateString => {
			if (selectedDates[selectedDateString]) {
				selectedDates[selectedDateString]?.slots.value.forEach((slotTime: { time: NgbTimeStruct }) => {
					slotsArray.push({
						type: formValue.interviewChannel,
						duration:
							formValue.interviewDuration === INTERVIEW_DURATIONS_CUSTOM
								? formValue.customDuration
								: formValue.interviewDuration,
						time: dateToTimeZoneUTC(
							Date.UTC(
								selectedDates[selectedDateString]?.year || 0,
								selectedDates[selectedDateString]?.month - 1 || 0,
								selectedDates[selectedDateString]?.day || 0,
								slotTime.time.hour,
								slotTime.time.minute,
								0,
							),
							formValue.timeZone,
						),

						timezone: formValue.timeZone,
						online_meetings:
							formValue.interviewChannel === INTERVIEW_CHANNEL.ONLINE
								? [
										{
											link: formValue.interviewId,
											passcode: formValue.interviewPassCode || '',
											type: formValue.meetingLinkType,
											access_token: formValue.access_token,
										},
								  ]
								: [],
						evaluation_form: formValue.evaluationForms,
						address: formValue.locationDropdown,
					});
				});
			}
		});
		return slotsArray;
	}
}

/* listToHtmlTable([["header1","header2"],["col1_value", "col2_value"],["col1_value2", "col2_value"]]) */
export function listToHtmlTable(data: string[][]): string {
	const result = ['<table class="w-100 table-striped">'];
	for (const row of data) {
		result.push('<tr>');
		for (const cell of row) {
			result.push(`<td>${cell}</td>`);
		}
		result.push('</tr>');
	}
	result.push('</table>');
	return result.join('');
}

export function getClickableLink(link: string): string {
	return link?.startsWith('http://') || link?.startsWith('https://') ? link : `http://${link}`;
}
