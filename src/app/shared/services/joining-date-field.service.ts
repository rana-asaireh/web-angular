import { Injectable } from '@angular/core';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, SelectedDate } from '@shared/models/dynamic-input.model';
import {
	convertFromSelectedDateToSelectedDates,
	getDateString,
	mapDaysToCurrentMonthDates,
} from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class JoiningDateFieldService {
	initializeJoiningDates({
		key,
		label,
		required,
		hideTopLabel,
		isMultiPeriod,
		allowedJoiningDays = [],
		selectedJoiningDates = [],
	}: {
		selectedJoiningDates: SelectedDate[];
		allowedJoiningDays: number[];
		isMultiPeriod: boolean;
		label: string;
		key: string;
		hideTopLabel?: boolean;
		required?: boolean;
	}): DynamicInput {
		const { answer, selectedDates } = this.getJoiningDates({
			selectedJoiningDates,
			allowedJoiningDays,
			isMultiPeriod,
		});

		return {
			key,
			label,
			answer,
			type: INPUT_BUILDER_TYPES.DATE,
			validations: {
				exists: required,
			},
			config: {
				hideTopLabel,
				multiple: true,
				customDatePicker: true,
				days: !isMultiPeriod,
				selectedDates,
			},
		};
	}

	joiningDatesChanged({ date, input }: { date: NgbDate; input: DynamicInput }): DynamicInput {
		const dateString = getDateString(date);
		const selectedDates = input.config?.selectedDates || {};
		if (selectedDates[dateString]) {
			delete selectedDates[dateString];
		} else {
			selectedDates[dateString] = { ...date } as SelectedDate;
		}

		input.config = { ...input.config, selectedDates };
		return input;
	}

	private getJoiningDates({
		selectedJoiningDates,
		allowedJoiningDays,
		isMultiPeriod,
	}: {
		selectedJoiningDates: SelectedDate[];
		allowedJoiningDays: number[];
		isMultiPeriod: boolean;
	}): { answer: string[]; selectedDates: Record<string, SelectedDate> } {
		let selectedDates: Record<string, SelectedDate> = {};

		if (isMultiPeriod) {
			const dates = selectedJoiningDates.length
				? selectedJoiningDates
				: mapDaysToCurrentMonthDates({ days: allowedJoiningDays });

			selectedDates = convertFromSelectedDateToSelectedDates({ selectedDates: dates as SelectedDate[] });
		} else if (!allowedJoiningDays.length) {
			allowedJoiningDays = selectedJoiningDates.map(({ day }) => (day as unknown) as number);
		}

		return {
			answer: (allowedJoiningDays as unknown) as string[],
			selectedDates,
		};
	}

	checkDisabledDates({
		joiningDates,
		joiningDays,
		date,
	}: {
		joiningDates: SelectedDate[];
		joiningDays: number[];
		date: NgbDate;
	}): boolean {
		if (joiningDays?.length) {
			return !joiningDays.includes(date.day);
		}
		if (joiningDates?.length) {
			return !joiningDates.some(
				({ year, month, day }) => year === date.year && month === date.month && day === date.day,
			);
		}
		return false;
	}
}
