import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DashboardTableColumn } from '@shared/models/dashboard-data.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-dashboard-modal',
	templateUrl: './dashboard-modal.component.html',
	styleUrls: ['./dashboard-modal.component.scss'],
})
export class DashboardModalComponent implements OnInit {
	@Input() title = '';
	@Input() searchLabel = '';
	@Input() searchKey = '';
	@Input() path!: string;
	@Input() dashboardFilterQueryString!: string;
	@Input() columns: DashboardTableColumn[] = [];
	// the rows are type of DashboardTableRow, used any to prevent compilation error
	@Input() rows: any[] = [];
	@Input() pagination = getPaginationInitials();
	@Input() loading = true;
	@Input() inputsFilterSchema: DynamicInput[] = [];
	@Output() pageChanged: EventEmitter<[number, string]> = new EventEmitter();
	@Output() searchChanged: EventEmitter<string> = new EventEmitter();
	@Output() searchButtonClicked: EventEmitter<string> = new EventEmitter();
	@Input() isShowSearchInput = true;
	@Input() isShowJobTitleInput = false;

	formGroup = new FormGroup({});
	searchInput!: DynamicInput;
	jobTitle: DynamicInput | undefined;
	name = '';

	constructor(public modal: NgbActiveModal, private jobListService: JobPostListService) {}

	ngOnInit(): void {
		this.searchInput = {
			key: this.searchKey || 'search',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: this.searchLabel,
			config: {
				hideTopLabel: true,
				classes: 'form-control-md fs-14',
			},
		};
		if (this.isShowJobTitleInput) {
			this.jobTitleList();
		}
	}

	changePage($event: number): void {
		this.pageChanged.emit([$event, this.formGroup.value.search]);
		this.searchButtonClicked.emit({ page: $event, ...objectWithoutNullableDataV2(this.formGroup.value) });
	}

	searchClicked(): void {
		this.searchChanged.emit(this.formGroup.value.search || '');
		this.searchButtonClicked.emit(objectWithoutNullableDataV2(this.formGroup.value));
		this.name = this.formGroup.value.search || '';
	}

	jobTitleList(event?: { data: { term: string; items: [string] } }): void {
		this.jobListService
			.getOfferJobTitles({ term: event?.data?.term || '', rejected: true })
			.subscribe((data: { docs: { title: string }[] }) => {
				this.jobTitle = {
					key: 'job_title',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					label: 'dashboard.job_title',
					config: {
						hideTopLabel: true,
					},
					options: data.docs.map((option: { title: string }) => {
						return {
							_id: option.title,
							option: option.title,
						};
					}),
				};
			});
	}
}
