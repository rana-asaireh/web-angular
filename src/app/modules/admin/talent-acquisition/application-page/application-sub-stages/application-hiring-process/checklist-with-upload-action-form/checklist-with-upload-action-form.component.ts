import { Component, Input, OnInit } from '@angular/core';
import { ActionsListPipe } from '../actions-list.pipe';
import { STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private filesService: FilesService,
	) {}

	@Input() applicationId = '';
	@Input() currentStage: any;
	actions: any;

	ngOnInit(): void {
		// TODO:: check why used pipe here
		const actionsListPipe = new ActionsListPipe();
		this.actions = actionsListPipe.transform(STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD, this.currentStage.actions);
	}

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

	viewFile(fileName: string): void {
		this.filesService.getFile(fileName).subscribe(res => {
			downloadFile(fileName, res);
		});
	}
}
