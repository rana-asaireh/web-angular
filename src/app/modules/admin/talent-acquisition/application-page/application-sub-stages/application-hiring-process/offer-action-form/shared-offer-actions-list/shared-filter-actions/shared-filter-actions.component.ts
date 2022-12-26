import { Component, OnInit, EventEmitter, Output, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { OFFER_STATUS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-shared-search-filters',
	templateUrl: './shared-filter-actions.component.html',
	styleUrls: ['./shared-filter-actions.component.scss'],
})
export class SharedFilterActionsComponent implements OnInit, AfterViewInit {
	@Output() queryChanges = new EventEmitter();
	@Output() resetFilter = new EventEmitter();
	@Input() isSharedProfile = false;
	formGroup = new FormGroup({});
	OfferStatus = OFFER_STATUS;
	dateFrom: DynamicInput = {
		key: 'date_from',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_from',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	dateTo: DynamicInput = {
		key: 'date_to',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_to',
		placeholder: 'date_to',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	jobTitle: DynamicInput | undefined;
	status: DynamicInput = {
		key: 'status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'status',
		options: Object.entries(this.OfferStatus)
			.filter((_: [string, number], value: number) => {
				return value !== this.OfferStatus.WAITING;
			})
			.map(([key, value]: [string, number]) => {
				return {
					_id: `${value}`,
					option: key.toLowerCase(),
				};
			}),
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	constructor(
		private jobListService: JobPostListService,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.jobTitleList();
		this.status.answer = [this.OfferStatus.PENDING + ''];
	}

	ngAfterViewInit(): void {
		this.route.queryParams.subscribe(param => {
			this.status.answer = param?.status || this.OfferStatus.PENDING;
			if (this.jobTitle) {
				this.jobTitle.answer = param?.job_title || '';
			}
			this.dateFrom.answer = param?.date_from || '';
			this.dateTo.answer = param?.date_to || '';
			if (this.formGroup.controls) {
				if (param?.status) {
					this.formGroup.controls.status.patchValue(param?.status);
				} else {
					this.formGroup.controls.status.patchValue(this.OfferStatus.PENDING + '');
				}
				if (this.jobTitle && param?.job_title) {
					this.formGroup.controls.job_title.patchValue(param?.job_title);
				} else if (this.jobTitle && !param?.job_title) {
					this.formGroup.controls.job_title.patchValue('');
				}
				if (param?.date_from) {
					this.formGroup.controls.date_from.patchValue(generateDateObject(param?.date_from));
				} else {
					this.formGroup.controls.date_from.patchValue('');
				}
				if (param?.date_to) {
					this.formGroup.controls.date_to.patchValue(generateDateObject(param?.date_to));
				} else {
					this.formGroup.controls.date_to.patchValue('');
				}
			}
		});
	}

	changeQuery(event: any): void {
		this.filtersV2Service.submitSearch({
			key: event.input.key,
			value: event?.event?.id || yearMonthDay(event?.event?.date),
		});
	}

	jobTitleList(event?: { data: { term: string; items: [string] } }): void {
		if (!this.isSharedProfile) {
			this.jobListService
				.getOfferJobTitles({ term: event?.data?.term || '' })
				.subscribe((data: { docs: { title: string }[] }) => {
					this.initJobTitles(data);
				});
		} else {
			this.jobListService
				.getProfileJobTitles({ term: event?.data?.term || '' })
				.subscribe((data: { docs: { title: string }[] }) => {
					this.initJobTitles(data);
				});
		}
	}

	resetForm(): void {
		this.filtersV2Service.resetFilters(this.formGroup);
	}

	initJobTitles(data: { docs: { title: string }[] }): void {
		const selectedTitle = this.route.snapshot.queryParams?.job_title || '';
		if (data.docs.length) {
			this.jobTitle = {
				key: 'job_title',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				label: 'talent_acquisition.job_title',
				options: data.docs.map((option: { title: string }) => {
					return {
						_id: option.title,
						option: option.title,
					};
				}),
				answer: [selectedTitle],
			};
		}
	}
}
