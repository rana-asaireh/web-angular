import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Admin } from '@shared/models/admin.model';
import { USER_TYPES } from '@shared/constants/users';
import { JOBS_TABS, JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { InfoSectionCard } from '@shared/models/info-section-card.model';
import { JobApproversModalComponent } from '../job-approvers-modal/job-approvers-modal.component';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() type = '';
	@Input() received = false;
	@Input() showActions = true;
	@Input() jobPost!: JobPost;
	@Input() isSelected = false;
	@Input() websiteSettings: any = null;
	@Input() form: FormGroup = new FormGroup({});
	@Output() selectedUpdated = new EventEmitter<any>();
	numberOfVacanciesCardInfoSchema!: InfoSectionCard;
	numberOfClosedVacanciesCardInfoSchema!: InfoSectionCard;
	numberOfVacanciesStillOpen!: InfoSectionCard;
	recruiterStr = '';
	hiringMgrStr = '';
	status!: Status;
	actions: any[] = [];
	currency = '';
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	shareToAgencyModalReference: NgbModalRef | null = null;
	addRecruiterModalRef: NgbModalRef | null = null;
	agenciesString = '';
	JOB_STATUS = JOB_STATUS;
	jobSelected: InputBase<string | boolean> = new Checkbox({
		key: 'jobSelected',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: false,
			switchSize: 'sm',
		},
	});
	currentUserLanguage = '';
	canAssignRecruiter = true;
	isAssignRecruiterEnabled = false;
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	document = document;
	constructor(private modalService: NgbModal, private currentUserService: CurrentUserService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.jobPost?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
			this.form?.controls?.jobSelected?.setValue(!!changes?.isSelected?.currentValue);
		}
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
			if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
				this.agenciesString = this.getAgenciesString(this.jobPost);
			}
		}
	}
	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.numberOfVacanciesCardInfoSchema = {
			label: 'man_power_plan.total_budgeted_vacancies',
			value: this.jobPost.basic_details.number_of_vacancies,
		};
		this.numberOfClosedVacanciesCardInfoSchema = {
			label: 'man_power_plan.vacancies_filled',
			value: this.jobPost?.closed_vacancies || 0,
			valueColor: 'text-danger',
		};
		this.numberOfVacanciesStillOpen = {
			label: 'man_power_plan.vacancies_still_open',
			value:
				this.jobPost.basic_details.number_of_vacancies - this.jobPost?.closed_vacancies <= 0
					? 0
					: this.jobPost.basic_details.number_of_vacancies - this.jobPost?.closed_vacancies,
			valueColor: 'text-success',
		};
		this.getStatus();
	}

	formatRecruiterStr(): void {
		const fullNamePipe = new FullNamePipe();
		const arr =
			this?.jobPost?.basic_details?.recruiters?.map((rec: any) => {
				return fullNamePipe.transform(rec as any);
			}) || [];
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				if (arr.indexOf(adminSt) === -1) {
					arr.push(adminSt);
				}
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	getAgenciesString(jobPost: JobPost): string {
		const arr: string[] = [];
		jobPost.shared_with?.forEach(agency => {
			arr.push(agency.agency?.name || '');
		});
		return arr.join(', ');
	}

	checkboxUpdated(): void {
		this.selectedUpdated.emit(this.jobPost._id);
	}

	openApproversModal($event: Event): void {
		$event.stopPropagation();
		const modalReference = this.modalService.open(JobApproversModalComponent, { centered: true });
		modalReference.componentInstance.jobPost = this.jobPost;
		modalReference.componentInstance.showApproversComponent = true;
	}
	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	canPublishJob(): void {
		if (this.type === JOBS_TABS.BUDGETED_VACANCIES) {
			const publishActionIndex = this.actions.findIndex(
				action => action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			);
			if (publishActionIndex > -1) {
				this.actions.splice(publishActionIndex, 1);
			}
		}
	}
}
