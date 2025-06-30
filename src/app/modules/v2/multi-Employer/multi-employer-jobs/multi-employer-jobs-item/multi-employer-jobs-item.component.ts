import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { EMPLOYER_JOBS_ACTIONS } from '@shared/constants/employer';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-multi-employer-jobs-item',
	templateUrl: './multi-employer-jobs-item.component.html',
	styleUrls: ['./multi-employer-jobs-item.component.scss'],
})
export class MultiEmployerJobsItemComponent implements OnInit {
	@Input() jobPostItem: JobPostGETModel | undefined;
	@Input() currentUserLanguage = '';
	@Output() takeAction = new EventEmitter<any>();
	stats: { [key in string]: number } | undefined = {};
	daysToclose = 0;
	JOB_STATUS = JOB_STATUS;
	EMPLOYER_JOBS_ACTIONS = EMPLOYER_JOBS_ACTIONS;
	canApproveReject = false;

	constructor(
		private modalService: NgbModal,
		private router: Router,
		private multiEmployerService: MultiEmployerService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getStatsAndDaysToClose();
		this.initRoles();
	}

	getStatsAndDaysToClose(): void {
		this.daysToclose = this.multiEmployerService.clacDaysToClose({
			expiryDate: this.jobPostItem?.extra_details?.expiry_date || '',
		});
		const stagesClone = this.jobPostItem?.stages_clone;
		const cumulativeStagesCount = stagesClone?.filter(stage =>
			['reviewed', 'interview'].includes(stage.name.toLowerCase()),
		);
		this.stats = this.jobPostItem?.stages_clone?.reduce((accStats, stage) => {
			const stageCount = Number(stage.applications_count);
			const stageName = stage.name.toLowerCase();
			accStats = { ...accStats, [stageName]: stageCount };

			if (stageName !== 'junk') {
				cumulativeStagesCount?.forEach(cumulativeStage => {
					if (stage.order > cumulativeStage.order) {
						const name = cumulativeStage.name.toLowerCase();
						accStats[name] = accStats[name] + stageCount;
					}
				});
			}

			return accStats;
		}, {});
	}

	initRoles(): void {
		this.canApproveReject =
			this.jobPostItem?.site_manager_approval?.status?.status?.name === JOB_STATUS.REQUESTED_PENDING;
	}

	viewJobDetails(): void {
		this.router.navigateByUrl(`/admin/multi-employer/jobs/details/${this.jobPostItem?._id}`);
	}

	openApproveModal(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.approve');
		modalReference.componentInstance.body = this.translateService.instant(
			'man_power_plan.approve_job_post_confirmation',
		);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.submitLabel = 'talent_acquisition.approve';
		modalReference.result
			.then(() => {
				if (modalReference) {
					this.takeAction.emit({
						jobId: this.jobPostItem?._id,
						action: EMPLOYER_JOBS_ACTIONS.APPROVE_EMPLOYER_JOB,
					});
				}
			})
			.catch(() => {});
	}

	openRejectModal(): void {
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = {
			labels: {
				textAreaLabel: 'talent_acquisition.reject_reason',
				confirmButtonLabel: 'talent_acquisition.reject',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			(result: { comment: string }) => {
				if (result && this.jobPostItem) {
					this.takeAction.emit({
						jobId: this.jobPostItem._id,
						action: this.EMPLOYER_JOBS_ACTIONS.REJECT_EMPLOYER_JOB,
						reason: result.comment,
					});
				}
			},
			() => {},
		);
	}
}
