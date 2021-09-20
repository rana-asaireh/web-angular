import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { JobPostListService } from '../../../man-power-plan/job-posts-list/job-post-list.service';
import { UsersList } from '@shared/models/user.model';
import { UsersService } from '../../../users/services/users.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ListService } from '../../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-advanced-search',
	templateUrl: './advanced-search.component.html',
	styleUrls: ['./advanced-search.component.scss'],
})
export class AdvancedSearchComponent implements OnInit {
	@Output() searchSubmitted = new EventEmitter();
	formGroup: FormGroup = new FormGroup({});
	jobType: InputBase<string> = new Dropdown({
		key: 'job_type',
		label: 'dashboard.job_type',
	});
	jobStatus: InputBase<string> = new Dropdown({
		key: 'job_status',
		label: 'dashboard.job_status',
	});
	byUser: InputBase<string> = new Dropdown({
		key: 'by_user',
		label: 'dashboard.by_user',
		config: {
			isSearchable: true,
		},
	});
	postedFrom = new Datepicker({
		key: 'posted_from',
		label: 'dashboard.job_posted',
		placeholder: 'dashboard.from',
		config: {
			defaultEmpty: true,
		},
	});
	postedTo = new Datepicker({
		key: 'posted_to',
		label: '',
		placeholder: 'dashboard.to',
		validation: {},
		config: {
			defaultEmpty: true,
			isDisabled: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private usersService: UsersService,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.loadJobTypes();
		this.loadJobStatuses();
		this.loadAdmins();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.jobType,
			this.jobStatus,
			this.postedFrom,
			this.postedTo,
			this.byUser,
		]);
	}

	loadJobTypes(term?: string): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.jobTypes, { name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe((data: any) => {
				this.jobType.options = populateDropDownItems(data.docs);
			});
	}

	loadJobStatuses(): void {
		this.jobPostListService.getStatuses().subscribe((data: any) => {
			this.jobStatus.options = populateDropDownItems(data);
		});
	}

	loadAdmins($event: any = ''): void {
		this.usersService.getUsersList({ page: 1, name: $event?.data?.term }).subscribe((data: UsersList) => {
			this.byUser.options = populateDropDownItems(data.docs);
		});
	}

	dateUpdated(event: any): void {
		const date = new Date(fromNgbDateToDate(event.date));

		// update min for post to date
		if (event.input.key === 'posted_from') {
			date.setDate(date.getDate() + 2);
			if (this.postedTo.validation) {
				this.postedTo.validation.min = generateDateObject(date);
			}
		}

		if (this.postedTo.config) {
			this.postedTo.config.isDisabled = false;
		}
	}

	onSubmit(): void {
		// generate query string
		const params = new URLSearchParams();

		if (this.formGroup.value.posted_from) {
			this.formGroup.value.posted_from = yearMonthDay(this.formGroup.value.posted_from);
		}
		if (this.formGroup.value.posted_to) {
			this.formGroup.value.posted_to = yearMonthDay(this.formGroup.value.posted_to);
		}

		for (const key of Object.keys(this.formGroup.value)) {
			if (this.formGroup.value[key]) {
				params.set(key, this.formGroup.value[key]);
			}
		}

		this.searchSubmitted.emit(params.toString());
	}
}
