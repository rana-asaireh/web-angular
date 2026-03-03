import { ChecklistActionService } from './checklist-action.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { Applicant } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { ChecklistItemService } from './checklist-item/checklist-item.service';
import { trackById } from '@shared/utilities/helpers';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit, OnChanges {
	@Input() editableMode = true;
	@Input() isCourses = true;
	@Input() application!: Applicant;
	@Input() currentStage: Stage | null = null;
	@Input() jobPost!: JobPostGETModel;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();
	@Output() checklistLoaded = new EventEmitter<boolean>();
	@Output() checklistValuesChanged = new EventEmitter<ChecklistResponse[]>();

	checklistValues!: ChecklistResponse[];
	loaded = false;
	canDoActionOnJobApplication = true;
	categories: ActionCategory[] = [];
	emptyCheckList = false;
	trackById = trackById;

	constructor(
		private checklistActionService: ChecklistActionService,
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private checklistItemService: ChecklistItemService,
	) {}

	ngOnInit(): void {
		this.getStageToView();
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
		this.initRoles();
	}

	initRoles() {
		if (![USER_TYPES.AGENCY, USER_TYPES.JOB_SEEKER].includes(this.currentUserService.getUserType())) {
			this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
		}
	}

	getStageToView(): void {
		if (!this.editableMode) {
			this.talentAcquisitionService.stageToViewObservable$.subscribe((stageToView: any) => {
				this.currentStage = { ...stageToView };
				this.loadChecklistValues();
			});
		}
	}

	ngOnChanges(): void {
		if (this.currentStage?._id) {
			this.loadChecklistValues();
		}
	}
	loadChecklistValues(): void {
		this.checklistItemUpdated.emit();
		this.checklistActionService.getChecklistValues(this.application._id, this.currentStage?._id || '').subscribe(
			(response: ChecklistResponse[]) => {
				this.checklistValues = response;
			},
			() => {},
			() => {
				if (this.currentStage?.categories) {
					const isAgency = this.currentUserService.getUserType() === USER_TYPES.AGENCY;
					this.categories = this.currentStage?.categories.map(category =>
						this.checklistItemService.fillItems({
							category,
							application: this.application,
							jobPost: this.jobPost,
							checklistValues: this.getChecklistValueByCategory(category._id),
							shouldCheckStatus: isAgency,
						}),
					);
					this.emptyCheckList = !!this.categories?.find(category => category.check_list?.length);
					this.checklistLoaded.emit(this.emptyCheckList);
					this.checklistValuesChanged.emit(this.checklistValues);
				}
				this.loaded = true;
			},
		);
	}

	getChecklistValueByCategory(categoryId: string): ChecklistResponse[] {
		return this.checklistValues.filter((item: ChecklistResponse) => item.category._id === categoryId);
	}
}
