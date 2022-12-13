import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { DownloadProcessLogs, ProcessLogs } from '@shared/models/process-logs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { APPLICATION_PROCESS_LOGS_COMMENT_TYPE } from '@shared/constants/general';
import { isNotNullable } from '@shared/utilities/object';
import { downloadFile } from '@shared/utilities/download-file';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { yearMonthDay } from '@shared/utilities/dates';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	@Input() application!: Applicant;
	logs!: ProcessLogs;
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE = APPLICATION_PROCESS_LOGS_COMMENT_TYPE;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	lang?: string;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getProcessLogs(this.application._id);
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getProcessLogs(applicationId: string): void {
		this.talentAcquisitionService.getProcessLogs(applicationId).subscribe(data => {
			this.logs = data;
			this.logs.stages.reverse();
		});
	}

	downloadProcessLogs(): void {
		const processDate = new LocalizedDatePipe(this.translateService);
		const processLogs: DownloadProcessLogs[] = [];
		this.logs.stages?.forEach(stage => {
			const fullStageComment: string[] = [];
			if (stage?.stage?.name === APPLICATION_STAGES.APPLIED) {
				fullStageComment.push(
					this.application.jobseeker.first_name,
					this.application.jobseeker.last_name,
					stage?.stage?.name,
				);
			} else {
				fullStageComment.push(this.translateService.instant('talent_acquisition.moved_to'), stage?.stage?.name);
			}
			if (this.lang === LANGUAGE.AR.toUpperCase()) {
				fullStageComment.reverse();
			}
			const stageAction = fullStageComment.join(' ');
			const stageActionDate = JSON.stringify(processDate.transform(yearMonthDay(stage.at), 'd MMM, y'));
			const stageActionTime = JSON.stringify(processDate.transform(yearMonthDay(stage.at), 'h:mm a'));
			const stageComment = {
				is_stage: true,
				action: stageAction.toString(),
				...(isNotNullable(stage?.at) && {
					date: stageActionDate,
					time: stageActionTime,
				}),
				...(isNotNullable(stage?.by) && {
					action_by:
						stage?.stage?.name === APPLICATION_STAGES.APPLIED
							? ''
							: stage?.by?.first_name + ' ' + stage?.by?.last_name,
				}),
			};
			processLogs.push(stageComment);
			stage?.comments?.forEach(comment => {
				let fullComment: string[] = [];
				let filePath = '';
				let isUploadedDoc = false;
				fullComment = comment?.comment?.map(word => {
					if (word === 'talent_acquisition.uploaded_document') {
						isUploadedDoc = true;
					}
					return this.translateService.instant(word);
				});
				if (this.lang === LANGUAGE.AR.toUpperCase()) {
					fullComment.reverse();
				}
				if (!!comment?.reason && isUploadedDoc) {
					filePath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(comment?.reason));
				}
				const commentAction = fullComment.join(' ');
				const commentActionDate = JSON.stringify(processDate.transform(yearMonthDay(comment.at), 'd MMM, y'));
				const commentActionTime = JSON.stringify(processDate.transform(yearMonthDay(comment.at), 'h:mm a'));

				const payloadComment = {
					is_stage: false,
					action: commentAction.toString(),
					...(isNotNullable(comment?.at) && {
						date: commentActionDate,
						time: commentActionTime,
					}),
					...(isNotNullable(filePath) && { file: filePath }),
					...(isNotNullable(comment?.by) && {
						action_by: comment?.by?.first_name + ' ' + comment?.by?.last_name,
					}),
				};
				processLogs.push(payloadComment);
			});
		});
		this.talentAcquisitionService.downloadProcessLogs(processLogs).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)), fileName);
		});
	}
}
