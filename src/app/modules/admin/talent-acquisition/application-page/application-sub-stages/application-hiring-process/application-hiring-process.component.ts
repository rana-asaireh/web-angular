import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stage';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	nextStage: Stage | null = null;
	ACTIONS = ACTIONS;
	interViewType: Dropdown | null = null;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {
		if (this.application) {
			this.nextStage = this.getNextStage(this.application);
		}
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.application.currentValue) {
			if (this.application) {
				this.nextStage = this.getNextStage(this.application);
			}
		}
	}

	moveToShortList(): void {
		this.talentAcquisitionService.moveCandidateToShortList(this.application._id).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		});
	}

	shareWithHiringManager(): void {
		this.talentAcquisitionService.shareToHiringManager(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.shared_with_hiring_manager_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}
	moveToUnsuccessful(): void {
		this.talentAcquisitionService.rejectCandidate(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.candidate_moved_to_unsuccessful'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}

	moveToTheNextStage(): void {}

	getNextStage(application: Applicant): Stage | null {
		const currentStageIndex = this.stages.findIndex((stage: Stage) => {
			return stage._id === application.current_stage.stage._id;
		});
		if (currentStageIndex > -1 && this.stages[currentStageIndex + 1]) {
			return this.stages[currentStageIndex + 1];
		}
		return null;
	}

	isActionsVisible(action: string /* , actions: Action[] */): boolean {
		return action === ACTIONS.INTERVIEW;
		// TODO: this should check for action instead of fixed interview action
		// return actions.find((_) /* (act: Action) */ => action === ACTIONS.INTERVIEW);
	}

	isInterviewActionVisible(/* nextStageActions: Action[] */): boolean {
		// TODO: this should check for interview action in the next stage, if so show it here
		// return nextStageActions.find((action: Action) => action.name === ACTIONS.INTERVIEW);
		return this.application.current_stage.stage.name === 'Shared';
	}

	moveToInterview(): void {
		/* this.talentAcquisitionService.moveCandidateToInterview(this.application._id).subscribe(_ => {
			this.toastService.show(this.translateService.instant('talent_acquisition.moved_interview_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		}); */
		const newCurrentStage = this.stages.find(stage => stage._id === this.nextStage?._id);
		if (newCurrentStage) {
			this.application.current_stage.stage = newCurrentStage;
		}
		this.nextStage = this.getNextStage(this.application);

		this.prepareInterViewForm();
	}

	isCurrentStageContainsInterviewAction(): boolean {
		const currentStage = this.stages.find(stage => stage._id === this.application.current_stage.stage?._id);
		return !!currentStage?.actions.find(action => {
			return action.name === ACTIONS.INTERVIEW;
		});
	}

	prepareInterViewForm(): void {
		this.interViewType = new Dropdown({
			key: 'interViewType',
			label: 'talent_acquisition.interview_type',
			options: [],
		});
	}
}
