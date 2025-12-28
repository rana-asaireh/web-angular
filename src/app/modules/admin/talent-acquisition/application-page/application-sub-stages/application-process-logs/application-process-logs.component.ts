import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { DownloadProcessLogs, InviewsProcessLog, ProcessLog } from '@shared/models/process-logs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import {
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE,
	DEFAULT_DATE_FORMAT,
	DEFAULT_DATE_TIME_FORMAT,
	DEFAULT_TIME_FORMAT,
} from '@shared/constants/general';
import { isNotNullable } from '@shared/utilities/object';
import { downloadFile, downloadFileUsingBlob } from '@shared/utilities/download-file';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { transformDate, yearMonthDay } from '@shared/utilities/dates';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Stage } from '@shared/models/stages.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ApplicationDetailService } from '../../application-detail.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import { UsersService } from '@modules/admin/users/services/users.service';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	logs!: ProcessLog[];
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE = APPLICATION_PROCESS_LOGS_COMMENT_TYPE;
	apiPaths = apiPaths;
	encodeURIComponent = encodeURIComponent;
	lang = '';
	enLanguage = LANGUAGE.EN.toUpperCase();
	websiteSettings!: WebsiteSettings;
	isProcessLogCollapsed: { [key in number]: boolean } = {};
	fullNameCandidate = '';
	titleJobPost = '';
	currentUserToken = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private applicationDetailService: ApplicationDetailService,
		private inviewsService: InviewsService,
		private usersService: UsersService,
		private localizedDate: LocalizedDatePipe,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.application?.currentValue) {
			this.processApplicationData();
		}
	}

	ngOnInit(): void {
		this.currentUserToken = this.currentUserService?.getUserData()?.token;
	}

	processApplicationData(): void {
		const { jobseeker, job_post } = this.application || {};
		this.getProcessLogs(this.application._id);
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();

		this.fullNameCandidate = jobseeker?.first_name + ' ' + jobseeker?.last_name;
		this.titleJobPost = job_post?.translations?.[this.lang]?.title || job_post?.basic_details?.title;
	}

	hasStageInfo(processLog: ProcessLog): boolean {
		return (
			!!processLog?.interviews?.length ||
			!!processLog?.offers?.length ||
			!!processLog?.assessment_submissions?.length ||
			!!processLog?.checklist?.length
		);
	}

	processLogCollapsedChange(index: number): void {
		this.isProcessLogCollapsed[index] = !this.isProcessLogCollapsed[index];
	}

	getInviewsReport(inviewsProcessLog?: InviewsProcessLog): void {
		if (inviewsProcessLog) {
			this.inviewsService.downloadInviewsReport(inviewsProcessLog.invitation_id).subscribe(data => {
				downloadFileUsingBlob(inviewsProcessLog.jobseeker_full_name, data);
			});
		}
	}

	getProcessLogs(applicationId: string): void {
		this.talentAcquisitionService.getProcessLogs(applicationId).subscribe(data => {
			this.logs = data;
			this.translateCommentStageName();

			this.logs.forEach((_, index) => {
				this.isProcessLogCollapsed[index] = true;
			});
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

	getCurrentStageName(log: any): string {
		return this.applicationDetailService.getCurrentStageName(this.jobPost?.stages_clone, log.stage._id);
	}
	getActionTimeWithNameOfAction(nameAction: any, time: any, userName?: string): any {
		const processDate = new LocalizedDatePipe(this.translateService);
		const sharedActionDate = JSON.stringify(processDate.transform(yearMonthDay(time.at), DEFAULT_DATE_FORMAT));
		const sharedActionTime = JSON.stringify(processDate.transform(yearMonthDay(time.at), DEFAULT_TIME_FORMAT));
		if (this.lang === LANGUAGE.AR.toUpperCase()) {
			return {
				// apply rtl direction for the string if the page is in arabic language
				action: '\u202B' + nameAction.join(' ') + '\u202C',
				time: '\u202B' + sharedActionTime + '\u202C',
				date: '\u202B' + sharedActionDate + '\u202C',
				actionBy: userName ? '\u202B' + userName + '\u202C' : '',
			};
		}

		return {
			action: nameAction.join(' ').toString(),
			time: sharedActionTime,
			date: sharedActionDate,
			actionBy: userName ? userName : '',
		};
	}

	downloadProcessLogs(): void {
		const processLogs: DownloadProcessLogs[] = [];
		this.logs?.forEach(stage => {
			const fullStageComment: string[] = [];
			if (stage?.stage?.name === APPLICATION_STAGES.APPLIED) {
				const { name, translations } = stage?.stage || {};
				fullStageComment.push(
					this.fullNameCandidate,
					this.translateService.instant(translations?.[this.lang]?.name || name, {
						candidate_name: this.fullNameCandidate,
						job_title: this.titleJobPost,
					}),
				);
			} else {
				fullStageComment.push(
					this.translateService.instant('talent_acquisition.moved_to'),
					stage?.stage?.translations?.[this.lang]?.name || stage?.stage?.name,
				);
			}

			const { action, time, date, actionBy } =
				this.getActionTimeWithNameOfAction(
					fullStageComment,
					{ at: stage?.created_at ?? stage?.created_by?.at },
					this.usersService.getUserFullNameWithDelegate({ user: stage.created_by }),
				) || {};

			processLogs.push({
				is_stage: true,
				action,
				time: isNotNullable(stage?.created_by?.at) ? time : '',
				date: isNotNullable(stage?.created_by?.at) ? date : '',
				file: '',
				action_by: actionBy,
			});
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
					return this.translateService.instant(word, {
						stageName: this.getCurrentStageName(stage),
						candidate_name: this.fullNameCandidate,
						job_title: this.titleJobPost,
					});
				});

				if (comment?.interviewer_suggested_dates?.length) {
					const comma = this.translateService.instant('others.comma_v4');
					const suggestedDateActionMessage = `${this.translateService.instant(
						'interview.suggested_dates',
					)}: `;
					const suggestedDates = comment.interviewer_suggested_dates
						.map(({ date: suggestedDate, timezone }) => {
							return `${this.localizedDate.transform(
								suggestedDate,
								DEFAULT_DATE_TIME_FORMAT,
							)}${comma}${this.translateService.instant('interview.timezone.' + timezone)}`;
						})

						.join(comma);
					fullComment = [`${suggestedDateActionMessage} ${suggestedDates}`];
				}

				if (!!comment?.reason && isUploadedDoc) {
					filePath = `${apiPaths.files.getFile.replace(
						'{file_key}',
						encodeURIComponent(comment?.reason),
					)}&token=${this.currentUserToken}`;
				}
				const actionTimeWithNameOfstageStageAction = this.getActionTimeWithNameOfAction(
					fullComment,
					comment,
					this.usersService.getUserFullNameWithDelegate({ user: comment.by, delegatee: comment?.delegatee }),
				);

				processLogs.push({
					is_stage: false,
					action: actionTimeWithNameOfstageStageAction?.action,
					time: isNotNullable(comment?.at) ? actionTimeWithNameOfstageStageAction?.time : '',
					date: isNotNullable(comment?.at) ? actionTimeWithNameOfstageStageAction?.date : '',
					file: isNotNullable(filePath) ? filePath : '',
					action_by: actionTimeWithNameOfstageStageAction.actionBy,
				});
			});
			stage?.shared?.shared?.forEach(shared => {
				const sharedReason: string[] = [];
				if (shared?.accepted === undefined) {
					sharedReason.push(
						this.translateService.instant('talent_acquisition.profile_shared_with_hiring_managers'),
					);
				} else if (shared.accepted) {
					sharedReason.push(this.translateService.instant('talent_acquisition.accepted'));
					if (shared?.reason) {
						sharedReason.push(
							this.translateService.instant('talent_acquisition.reason_v2'),
							':',
							shared.reason,
						);
					}
				} else {
					sharedReason.push(
						this.translateService.instant('talent_acquisition.rejected'),
						',',
						this.translateService.instant('talent_acquisition.reason_v2'),
						':',
						shared.reason,
					);
				}

				const actionTimeWithNameOfSharedAction = this.getActionTimeWithNameOfAction(
					sharedReason,
					shared,
					this.usersService.getUserFullNameWithDelegate({ user: shared?.by, delegatee: shared?.delegatee }),
				);
				processLogs.push({
					is_stage: false,
					action: actionTimeWithNameOfSharedAction?.action,
					time: isNotNullable(shared?.at) ? actionTimeWithNameOfSharedAction?.time : '',
					date: isNotNullable(shared?.at) ? actionTimeWithNameOfSharedAction?.date : '',
					file: '',
					action_by: actionTimeWithNameOfSharedAction.actionBy,
				});
			});
		});
		this.talentAcquisitionService.downloadProcessLogs(processLogs).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)), fileName);
		});
	}

	transformDate(data: string, format: string) {
		const localizedDatePipe = new LocalizedDatePipe(this.translateService);
		return transformDate(data, format, localizedDatePipe);
	}
}
