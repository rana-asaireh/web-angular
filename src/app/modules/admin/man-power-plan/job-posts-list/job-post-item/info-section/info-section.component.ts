import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Admin } from '@shared/models/admin.model';
import { USER_TYPES } from '@shared/constants/users';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { JobApproversModalComponent } from '../job-approvers-modal/job-approvers-modal.component';
import { APPROVAL_STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() received = false;
	@Input() showActions = true;
	@Input() jobPost!: JobPost;
	@Input() isSelected = false;
	@Input() form: FormGroup = new FormGroup({});
	@Input() hideRequisitionViewDetails = false;
	@Input() showTitleStatusApprover = false;
	@Output() selectedUpdated = new EventEmitter<any>();
	numberOfVacanciesStillOpen!: number;
	recruiterStr = '';
	hiringMgrStr = '';
	status!: Status;
	actions: any[] = [];
	currency = '';
	agenciesString = '';
	JOB_STATUS = JOB_STATUS;
	currentUserLanguage = '';
	canAssignRecruiter = true;
	isAssignRecruiterEnabled = false;
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	document = document;
	JOBS_TABS = JOBS_TABS;
	statusOfjobPostLatestStatus?: Status;
	jobPostLatestStatusBy?: Admin;
	jobPostLatestStatusOnBehalf?: Admin;
	jobPostLatestStatusAt?: Date;
	jobPostLatestStatusName!: string;
	APPROVAL_STATUS = APPROVAL_STATUS;

	constructor(private modalService: NgbModal, private currentUserService: CurrentUserService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.jobPost?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
			this.form?.controls?.jobSelected?.setValue(!!changes?.isSelected?.currentValue);
		}
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
			this.getjobPostLatestStatusData();
			if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
				this.agenciesString = this.getAgenciesString(this.jobPost);
			}
		}
	}
	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getStatus();
		this.numberOfVacanciesStillOpen =
			this.jobPost?.basic_details?.number_of_vacancies - this.jobPost?.closed_vacancies <= 0
				? 0
				: isNaN(this.jobPost?.basic_details?.number_of_vacancies - this.jobPost?.closed_vacancies)
				? 0
				: this.jobPost?.basic_details?.number_of_vacancies - this.jobPost?.closed_vacancies;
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

	getjobPostLatestStatusData(): void {
		const { on_behalf, by, at, status } = this.jobPost?.latest_status || {};
		this.jobPostLatestStatusOnBehalf = on_behalf;
		this.jobPostLatestStatusBy = by;
		this.jobPostLatestStatusAt = at;
		this.statusOfjobPostLatestStatus = status;
		this.jobPostLatestStatusName = status?.name;
	}
}
