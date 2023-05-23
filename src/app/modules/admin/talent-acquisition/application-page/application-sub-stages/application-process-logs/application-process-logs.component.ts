import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { DownloadProcessLogs, ProcessLog } from '@shared/models/process-logs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { APPLICATION_PROCESS_LOGS_COMMENT_TYPE } from '@shared/constants/general';
import { isNotNullable } from '@shared/utilities/object';
import { downloadFile } from '@shared/utilities/download-file';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { yearMonthDay } from '@shared/utilities/dates';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	@Input() application!: Applicant;
	logs!: ProcessLog[];
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE = APPLICATION_PROCESS_LOGS_COMMENT_TYPE;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	lang = '';
	enLanguage = LANGUAGE.EN.toUpperCase();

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
			this.translateCommentStageName();
			this.logs.reverse();
		});
	}

	// to translate the stages name back with stage comments in proccess logs
	translateCommentStageName(): void {
		this.logs = this.logs.map((processLog: ProcessLog) => {
			return {
				...processLog,
				comments: processLog.comments.map(stageComment => {
					return {
						...stageComment,
						comment: stageComment.comment.map(commentItem => {
							return this.getStage(commentItem)?.translations?.[this.lang].name || commentItem;
						}),
					};
				}),
			};
		});
	}

	getStage(stageName: string): Stage | undefined {
		return this.application.job_post.stages_clone?.find(stage => stage.name === stageName);
	}

	downloadProcessLogs(): void {
		const processDate = new LocalizedDatePipe(this.translateService);
		const processLogs: DownloadProcessLogs[] = [];
		this.logs?.forEach(stage => {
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
			const stageActionDate = JSON.stringify(
				processDate.transform(yearMonthDay(stage.created_by?.at), 'd MMM, y'),
			);
			const stageActionTime = JSON.stringify(processDate.transform(yearMonthDay(stage.created_by?.at), 'h:mm a'));
			const stageComment = {
				is_stage: true,
				action: stageAction.toString(),
				time: isNotNullable(stage?.created_by?.at) ? stageActionTime : '',
				date: isNotNullable(stage?.created_by?.at) ? stageActionDate : '',
				file: '',
				action_by: isNotNullable(stage?.created_by) ? stage?.created_by?.full_name : '',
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
					if (comment.type === APPLICATION_PROCESS_LOGS_COMMENT_TYPE.TEAM_FEEDS) {
						return this.translateService.instant('talent_acquisition.team_feeds') + ' : ' + word;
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
					time: isNotNullable(comment?.at) ? commentActionTime : '',
					date: isNotNullable(comment?.at) ? commentActionDate : '',
					file: isNotNullable(filePath) ? filePath : '',
					action_by: isNotNullable(comment?.by) ? comment?.by?.first_name + ' ' + comment?.by?.last_name : '',
				};
				processLogs.push(payloadComment);
			});
			stage?.shared?.shared?.forEach(shared => {
				const fullShared: string[] = [];
				if (shared?.accepted === undefined) {
					fullShared.push(
						this.translateService.instant('talent_acquisition.profile_shared_with_hiring_managers'),
					);
				} else if (shared.accepted) {
					fullShared.push(this.translateService.instant('talent_acquisition.accepted'));
					if (shared?.reason) {
						fullShared.push(
							this.translateService.instant('talent_acquisition.reason'),
							':',
							this.translateService.instant(shared.reason),
						);
					}
				} else {
					fullShared.push(
						this.translateService.instant('talent_acquisition.rejected'),
						',',
						this.translateService.instant('talent_acquisition.reason'),
						':',
						this.translateService.instant(shared.reason),
					);
				}
				if (this.lang === LANGUAGE.AR.toUpperCase()) {
					fullShared.reverse();
				}
				const sharedActionDate = JSON.stringify(processDate.transform(yearMonthDay(shared.at), 'd MMM, y'));
				const sharedActionTime = JSON.stringify(processDate.transform(yearMonthDay(shared.at), 'h:mm a'));
				const sharedAction = fullShared.join(' ');

				const sharedComment = {
					is_stage: false,
					action: sharedAction.toString(),
					time: isNotNullable(shared?.at) ? sharedActionTime : '',
					date: isNotNullable(shared?.at) ? sharedActionDate : '',
					file: '',
					action_by: isNotNullable(shared?.by?.full_name) ? shared.by?.full_name : '',
				};
				processLogs.push(sharedComment);
			});
		});
		this.talentAcquisitionService.downloadProcessLogs(processLogs).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)), fileName);
		});
	}
}
