import { Injectable } from '@angular/core';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, SelectedDate, SelectedDates } from '@shared/models/dynamic-input.model';
import { getDateString, mapDaysToCurrentMonthDates } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class JoiningDateFieldService {
	generateJoiningDates({
		key,
		label,
		required,
		hideTopLabel,
		isMultiPeriod,
		allowedJoiningDays = [],
		selectedJoiningDates = [],
		minDate,
	}: {
		selectedJoiningDates: SelectedDate[];
		allowedJoiningDays: number[];
		isMultiPeriod: boolean;
		label: string;
		key: string;
		hideTopLabel?: boolean;
		required?: boolean;
		minDate?: NgbDate;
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
				min: minDate,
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

			selectedDates = this.convertFromSelectedDateToSelectedDates({ selectedDates: dates as SelectedDate[] });
		} else if (!allowedJoiningDays.length) {
			allowedJoiningDays = selectedJoiningDates.map(({ day }) => day);
		}

		return {
			answer: (allowedJoiningDays as unknown) as string[],
			selectedDates,
		};
	}

	checkDisabledDates({
		joiningDates,
		joiningDays,
		dateValue,
	}: {
		joiningDates: SelectedDate[];
		joiningDays: number[];
		dateValue: NgbDate;
	}): boolean {
		const { day: dDay, month: dMonth, year: dYear } = dateValue;
		return (
			(!!joiningDays.length && !joiningDays.includes(dDay)) ||
			(!!joiningDates.length &&
				!joiningDates.some(({ year, month, day }) => year === dYear && month === dMonth && day === dDay))
		);
	}

	/**
	 * Converts an array of `SelectedDate` objects into a SelectedDates object.
	 * we need this to use it in the `config.selectedDates` property of the `DynamicInput` object.
	 */
	convertFromSelectedDateToSelectedDates = ({ selectedDates }: { selectedDates: SelectedDate[] }): SelectedDates => {
		const joiningSelectedDates: SelectedDates = {};
		selectedDates.forEach(date => {
			const dateString = getDateString(date);
			joiningSelectedDates[dateString] = date;
		});

		return joiningSelectedDates;
	};
}
