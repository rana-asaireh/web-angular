import { Stage } from '@shared/models/stages.model';
import { ChecklistActionService } from './checklist-action.service';
import { Component, Input, OnInit } from '@angular/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ChecklistResponse } from '@shared/models/checklist.mode';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit {
	@Input() applicationId = '';
	@Input() currentStage!: any;
	checklistValues!: ChecklistResponse[];
	loaded = false;
	stage!: Stage;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private checklistActionService: ChecklistActionService,
	) {}

	ngOnInit(): void {
		this.stage = this.currentStage.stage ? this.currentStage.stage : this.currentStage;
		this.checklistActionService.getChecklistValues(this.applicationId, this.stage._id).subscribe(
			(response: ChecklistResponse[]) => {
				this.checklistValues = response;
			},
			() => {},
			() => {
				this.loaded = true;
			},
		);
	}

	getChecklistValueByCategory(categoryId: string): ChecklistResponse[] {
		return this.checklistValues.filter((item: ChecklistResponse) => item.category._id === categoryId);
	}

	// TODO: to be removed
	submitActionOnItem(item: any, actionName: string): void {
		this.talentAcquisitionService
			.checklistWithDocumentAction({
				applicationId: this.applicationId,
				stage_action: this.currentStage.actions[0]._id,
				action_item: item._id,
				action: actionName,
			})
			.subscribe(
				() => {
					item.details[0].response = {};

					if (actionName === 'approve') {
						item.details[0].response.by = this.currentUserService.getUserData().user._id;
					} else if (actionName === 'reject') {
						item.details[0].response.by = this.currentUserService.getUserData().user._id;
					}

					this.toastService.show(
						this.translateService.instant('talent_acquisition.action_done_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				},
				() => {},
			);
	}
}
