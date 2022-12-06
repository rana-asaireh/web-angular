import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { ProcessLogs } from '@shared/models/process-logs.model';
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
		const processLogs: any = [];
		this.logs.stages?.map(stage => {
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
			if (this.lang === LANGUAGE.AR) {
				fullStageComment.reverse();
			}
			const stageComment = {
				action: fullStageComment.join(' '),
				...(isNotNullable(stage?.at) && {
					date: processDate.transform(yearMonthDay(stage.at), 'd MMM, y'),
					time: processDate.transform(yearMonthDay(stage.at), 'h:mm a'),
				}),
				...(isNotNullable(stage?.by) && {
					action_by:
						stage?.stage?.name === APPLICATION_STAGES.APPLIED
							? ''
							: stage?.by?.first_name + ' ' + stage?.by?.last_name,
				}),
			};
			processLogs.push(stageComment);
			stage?.comments?.map(comment => {
				let fullComment: string[] = [];
				let filePath = '';
				fullComment = comment?.comment?.map(word => {
					return this.translateService.instant(word);
				});
				if (this.lang === LANGUAGE.AR) {
					fullComment.reverse();
				}
				if (!!comment?.reason) {
					filePath = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(comment?.reason));
				}
				const payloadCommnet = {
					action: fullComment.join(' '),
					...(isNotNullable(comment?.at) && {
						date: processDate.transform(yearMonthDay(comment.at), 'd MMM, y'),
						time: processDate.transform(yearMonthDay(comment.at), 'h:mm a'),
					}),
					...(isNotNullable(comment?.reason) && { file: filePath }),
					...(isNotNullable(comment?.by) && {
						action_by: comment?.by?.first_name + ' ' + comment?.by?.last_name,
					}),
				};
				processLogs.push(payloadCommnet);
			});
		});
		this.talentAcquisitionService.downloadProcessLogs(processLogs).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)), fileName);
		});
	}
}
