import { Component, OnInit } from '@angular/core';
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
export class RecentRegistrationsComponent implements OnInit {
	currentLang = LANGUAGE.EN;
	page = 1;
	totalPages = 1;
	users: Hit[][] = [];
	apiPaths = apiPaths;
	formGroup = new FormGroup({});
	isLoading = true;
	constructor(
		public candidateAnalyticsService: CandidateAnalyticsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit() {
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
		if (!keepOldResponse) {
			this.isLoading = true;
		}
		this.candidateAnalyticsService.getJobseekerRecentRegistrations({ params }).subscribe(
			data => {
				const dataHits = data?.hits?.hits;
				if (keepOldResponse) {
					this.users = [...this.users, dataHits];
				} else {
					this.users = dataHits?.length ? [dataHits] : [];
				}
				if (this.page === 1 && data?.hits?.total?.value) {
					this.totalPages = Math.ceil(data.hits.total.value / 20);
				}
			},
			() => {},
			() => {
				this.isLoading = false;
			},
		);
	}
	selectedCountry = '';
	filterStartDate: DynamicInput = {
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
	filterEndDate: DynamicInput = {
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

	additionalFunctionsMapper = {
		updateToDateMaxDateValidation: (value: NgbDate) => this.updateToDateMaxDateValidation(value),
		updateFromDateMaxDateValidation: (value: NgbDate) => this.updateFromDateMaxDateValidation(value),
		assignSelectedCountry: (value: string) => this.assignSelectedCountry(value),
	};

	assignSelectedCountry(value: string): void {
		this.selectedCountry = value;
	}

	handleFilterChanged({
		event,
		additionalFunctionKey,
	}: {
		event:
			| {
					id: string;
					input: DynamicInput;
			  }
			| { date: NgbDate; input: DynamicInput };
		additionalFunctionKey?: string;
	}): void {
		let value;
		const isNonDateInput = 'id' in event;
		if (isNonDateInput) {
			value = event?.id;
		} else {
			value = event?.date;
		}
		this.page = 1;
		const params = { ...this.formGroup.getRawValue(), [event?.input?.key]: value, page: 1 };
		this.getJobseekerRecentRegistrationResponse({ params });
		if (additionalFunctionKey) {
			this.additionalFunctionsMapper?.[additionalFunctionKey]?.(value);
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
		this.filterEndDate.validations = { ...this.filterEndDate.validations, min: value };
		this.filterEndDate = { ...this.filterEndDate };
	}

	updateFromDateMaxDateValidation(value: NgbDate): void {
		value.day = value.day - 1;
		this.filterStartDate.validations = { ...this.filterStartDate.validations, max: value };
		this.filterStartDate = { ...this.filterStartDate };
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
