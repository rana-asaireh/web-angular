import { ToastService } from '@shared/services/toast/toast.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, Input, OnInit } from '@angular/core';
import { Applicant, Stage2 } from '@shared/models/applicant';
import { STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	@Input() jobItem!: Applicant;
	public isCollapsed = true;
	stageActions = STAGE_ACTIONS;
	currentStage: Stage | null = null;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private jobSeekerJobService: JobSeekerJobsService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.jobItem.stages = (this.jobItem.stages as Array<Stage2>).reverse();
		this.currentStage =
			this.jobItem.job_post.stages_clone?.find((stage: Stage) => {
				return stage._id === this.jobItem.current_stage.stage._id;
			}) || null;
	}

	getActiveStageIndex(): number {
		return (
			this.jobItem.stages?.findIndex((stage: Stage2) => {
				return (this.jobItem.current_stage.stage.name as string) === stage.stage;
			}) || -1
		);
	}

	isStage(actionName: string): boolean {
		if (this.jobItem.current_stage.stage.actions) {
			return !!this.jobItem.current_stage.stage.actions.find(actionItem => {
				return actionItem.name === actionName;
			});
		}
		return false;
	}

	canWithdrawJobApplication(): boolean {
		return this.jobItem?.current_stage?.stage?.order === 1;
	}

	async withdrawJobApplication(): Promise<void> {
		const confirmationModal = this.modalService.open(ModalComponent);
		confirmationModal.componentInstance.body = this.translateService.instant(
			'job_seeker.withdraw_confirmation_message',
		);
		if (await confirmationModal.result.catch(() => {})) {
			this.jobSeekerJobService.withdrawJobApplication(this.jobItem._id).subscribe(() => {
				this.toastService.show(this.translateService.instant('job_seeker.withdraw_success_message'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}
}
