import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DashboardTableColumn, FilterPayload } from '@shared/models/dashboard-data.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TranslateService } from '@ngx-translate/core';
import { MOBILE_NUMBER } from '@shared/constants/dashboard';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-dashboard-modal',
	templateUrl: './dashboard-modal.component.html',
	styleUrls: ['./dashboard-modal.component.scss'],
})
export class DashboardModalComponent implements OnInit {
	@Input() title = '';
	@Input() searchLabel = '';
	@Input() searchPlaceholder = '';
	@Input() searchKey = 'search';
	@Input() path!: string;
	@Input() toastMessage = 'dashboard.export_dashboard_to_excel';
	@Input() dashboardFilterQueryString: { [key: string]: string | number } = {};
	@Input() paramInput!: any;
	@Input() columns: DashboardTableColumn[] = [];
	// the rows are type of DashboardTableRow, used any to prevent compilation error
	@Input() rows: any[] = [];
	@Input() pagination = getPaginationInitials();
	@Input() loading = true;
	@Input() inputsFilterSchema: DynamicInput[] = [];
	@Output() pageChanged: EventEmitter<[number, string]> = new EventEmitter();
	@Output() searchButtonClicked: EventEmitter<string> = new EventEmitter();
	@Output() exportButtonClicked: EventEmitter<FilterPayload> = new EventEmitter();
	@Input() isShowSearchInput = true;
	@Input() isShowJobTitleInput = false;
	@Input() defaultParams = {};
	@Input() isRejectedOfferType = false;
	@Input() isWithSortingInput = false;
	formGroup = new FormGroup({});
	searchInput!: DynamicInput;
	jobTitle: DynamicInput | undefined;
	params!: any;
	modalSchema!: ModalWrapper;
	MOBILE_NUMBER = MOBILE_NUMBER;
	sortTypeInput: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'order',
		answer: ['desc'],
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'asc', label: this.translateService.instant('others.asc'), icon: 'ri-arrow-up-line' },
				{ value: 'desc', label: this.translateService.instant('others.desc'), icon: 'ri-arrow-down-line' },
			],
			classes: 'h-lg',
		},
		validations: { exists: true },
	};

	constructor(
		public modal: NgbActiveModal,
		private jobListService: JobPostListService,
		private translateService: TranslateService,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.title,
			isCloseButtonShown: false,
			isSubmitButtonShown: false,
		};
		this.searchInput = {
			key: this.searchKey,
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: this.searchLabel,
			placeholder: this.searchPlaceholder,
			config: {
				hideTopLabel: true,
				classes: 'form-control-md fs-14',
			},
		};
		if (this.isShowJobTitleInput) {
			this.jobTitleList();
		}
		this.defaultParams = {
			...this.defaultParams,
			...(this.paramInput?.internal && { internal: this.paramInput.internal }),
			...(this.paramInput?.stage && { stage: this.paramInput.stage }),
		};
		this.params = {
			...this.defaultParams,
		};
	}

	changePage($event: number): void {
		const params = {
			...this.params,
			...objectWithoutNullableDataV2(this.formGroup.value),
			page: $event,
		};
		this.pageChanged.emit(params);
	}

	generateParams(searchParams: any, isReset = false): void {
		if (isReset) {
			this.params = {
				...this.defaultParams,
			};
			return;
		}
		this.params = {
			...this.defaultParams,
			...(searchParams?.job_title && { job_title: searchParams.job_title }),
			...(searchParams?.active && { active: searchParams.active }),
			...(searchParams?.rejection_date_from?.day && {
				rejection_date_from: yearMonthDay(searchParams.rejection_date_from),
			}),
			...(searchParams?.rejection_date_to?.day && {
				rejection_date_to: yearMonthDay(searchParams.rejection_date_to),
			}),
			...(searchParams?.acceptance_date_from?.day && {
				acceptance_date_from: yearMonthDay(searchParams.acceptance_date_from),
			}),
			...(searchParams?.acceptance_date_to?.day && {
				acceptance_date_to: yearMonthDay(searchParams.acceptance_date_to),
			}),
			...(searchParams?.order && {
				order: searchParams?.order,
			}),
			...(this.formGroup.value?.[this.searchKey] &&
				this.paramInput?.searchInput && {
					[this.paramInput.searchInput]: this.formGroup.value[this.searchKey],
				}),
			...(this.formGroup.value?.[this.searchKey] &&
				!this.paramInput?.searchInput && {
					name: this.formGroup.value[this.searchKey],
				}),
		};
		this.params?.search ? delete this.params?.search : null;
	}

	searchClicked(isReset = false): void {
		if (isReset && this.isWithSortingInput) {
			this.formGroup?.controls?.[this.sortTypeInput.key]?.patchValue('desc');
		}
		const searchParams = objectWithoutNullableDataV2(this.formGroup.value);
		this.searchButtonClicked.emit(searchParams);
		this.generateParams(searchParams, isReset);
	}

	sortTypeChanged(): void {
		const searchParams = objectWithoutNullableDataV2(this.formGroup.value);
		this.generateParams(searchParams, false);
		this.searchButtonClicked.emit(searchParams);
	}
	inputsFilterCheckboxUpdated() {
		if (this.isShowJobTitleInput && this.jobTitle) {
			this.formGroup.get('job_title')?.reset();
			this.jobTitleList();
		}
	}

	jobTitleList(event?: { data: { term: string; items: [string] } }): void {
		this.jobListService
			.getOfferJobTitles({
				term: event?.data?.term || '',
				offer_status: this.isRejectedOfferType ? 0 : 1,
				...this.activatedRoute.snapshot.queryParams,
				...(this.formGroup?.value?.active && {
					active: true,
				}),
			})
			.subscribe((data: { docs: { title: string }[] }) => {
				this.jobTitle = {
					key: 'job_title',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					label: 'dashboard.job_title',
					placeholder: 'dashboard.job_title',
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
	reset() {
		this.formGroup.reset();
		this.searchClicked(true);
		if (this.isShowJobTitleInput && this.jobTitle) {
			this.jobTitleList();
		}
	}

	exportToExcel(): void {
		const searchParams = objectWithoutNullableDataV2(this.formGroup.value);
		this.exportButtonClicked.emit(searchParams);
	}
}
