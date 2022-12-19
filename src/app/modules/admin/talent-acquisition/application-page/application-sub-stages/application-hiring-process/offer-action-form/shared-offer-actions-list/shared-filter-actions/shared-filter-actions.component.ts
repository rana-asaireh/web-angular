import { Component, OnInit, EventEmitter, Output, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OFFER_STATUS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-shared-search-filters',
	templateUrl: './shared-filter-actions.component.html',
	styleUrls: ['./shared-filter-actions.component.scss'],
})
export class SharedFilterActionsComponent implements OnInit {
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
	constructor(private jobListService: JobPostListService) {}

	ngOnInit(): void {
		this.jobTitleList();
		this.status.answer = [this.OfferStatus.PENDING + ''];
	}

	changeQuery(event: any): void {
		this.queryChanges.emit(event);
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
		this.formGroup.reset();
		this.formGroup.patchValue({ status: 'Pending' });
		this.resetFilter.emit();
	}

	initJobTitles(data: { docs: { title: string }[] }): void {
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
			};
		}
	}
}
