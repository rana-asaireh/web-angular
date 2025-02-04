import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { Hit } from '@shared/models/elastic.model';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-recent-registrations',
	templateUrl: './recent-registrations.component.html',
	styleUrls: ['./recent-registrations.component.scss'],
})
export class RecentRegistrationsComponent {
	currentLang = LANGUAGE.EN;
	page = 1;
	totalPages = 1;
	users: Hit[] = [];
	apiPaths = apiPaths;
	constructor(
		public candidateAnalyticsService: CandidateAnalyticsService,
		private currentUserService: CurrentUserService,
	) {
		this.getJobseekerRecentRegistrationResponse({ params: { page: String(this.page) } });
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getJobseekerRecentRegistrationResponse({
		params,
		keepOldResponse = false,
	}: {
		params?: { [key: string]: string };
		keepOldResponse?: boolean;
	}) {
		this.candidateAnalyticsService.getJobseekerRecentRegistrations({ params }).subscribe(data => {
			if (keepOldResponse) {
				this.users = [...this.users, ...data?.hits?.hits];
			} else {
				this.users = data?.hits?.hits;
			}
			if (this.page === 1 && data?.hits?.total?.value) {
				this.totalPages = Math.ceil(data.hits.total.value / 20);
			}
		});
	}

	formGroup = new FormGroup({});
	selectedCountry = '';
	from: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DATE,
		key: 'from',
		label: 'dashboard.from',
		placeholder: 'dashboard.from',
		config: {
			hideTopLabel: true,
			canClearAll: true,
		},
		validations: {
			max: generateDateObject(new Date()),
		},
	};
	to: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DATE,
		key: 'to',
		label: 'dashboard.to',
		placeholder: 'dashboard.to',
		config: {
			hideTopLabel: true,
		},
		validations: {
			max: generateDateObject(new Date()),
		},
	};
	education: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'education',
		label: 'dashboard.education',
		placeholder: 'dashboard.education',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	nationality: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'nationality',
		label: 'dashboard.nationality',
		placeholder: 'dashboard.nationality',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	country: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'country',
		label: 'dashboard.country',
		placeholder: 'dashboard.country',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	city: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'city',
		label: 'dashboard.city',
		placeholder: 'dashboard.city',
		config: {
			hideTopLabel: true,
		},
		dropdown_values_key: DROPDOWN_VALUES.CITIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
	};
	assignSelectedCountry(value: string): void {
		this.selectedCountry = value;
	}

	handleFilterChanged({
		event,
		additionalFunction,
	}: {
		event:
			| {
					id: string;
					input: DynamicInput;
			  }
			| { date: NgbDate; input: DynamicInput };
		additionalFunction?: Function;
	}): void {
		let value;
		if ('id' in event) {
			value = event?.id;
		} else {
			value = event?.date;
		}
		const params = { ...this.formGroup.getRawValue(), [event?.input?.key]: value };
		this.getJobseekerRecentRegistrationResponse({ params });
		if (additionalFunction) {
			additionalFunction(value);
		}
	}

	loadNextPageOnScrollEnd() {
		const nextPage = this.page + 1;
		const params = { ...this.formGroup.getRawValue(), page: String(nextPage) };
		this.page = nextPage;
		this.getJobseekerRecentRegistrationResponse({ params, keepOldResponse: true });
	}

	updateToDateMaxDateValidation(value: NgbDate): void {
		value.day = value.day + 1;
		this.to.validations = { ...this.to.validations, min: value };
		this.to = { ...this.to };
	}

	updateFromDateMaxDateValidation(value: NgbDate): void {
		value.day = value.day - 1;
		this.from.validations = { ...this.from.validations, max: value };
		this.from = { ...this.from };
	}

	checkIfHasNextPage(): boolean {
		return this.page + 1 <= this.totalPages;
	}

	getExportParams(): { [key: string]: string | NgbDate } {
		const params: { [key: string]: string } = {};
		Object.entries(this.formGroup.getRawValue()).forEach(([key, value]) => {
			if (isNotNullable(value)) {
				if (typeof value === 'string') {
					params[key] = value;
				} else {
					params[key] = yearMonthDay(value);
				}
			}
		});

		return params;
	}
}
