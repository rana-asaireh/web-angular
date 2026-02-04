import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { isString } from '@shared/utilities/string';
import { Comment } from '@shared/models/team-feeds.model';
import { ApplicantHistory } from '@shared/models/applicant-history';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { Stage } from '@shared/models/stages.model';
import { APPLICATION_PROCESS_LOGS_COMMENT_TYPE } from '@shared/constants/general';
import { transformDate } from '@shared/utilities/dates';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { ProcessLog } from '@shared/models/process-logs.model';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';

@Component({
	selector: 'hyr-candidate-history-item',
	templateUrl: './candidate-history-item.component.html',
	styleUrls: ['./candidate-history-item.component.scss'],
})
export class CandidateHistoryItemComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService, public translateService: TranslateService) {}

	@Input() historyItem!: ApplicantHistory;
	@Input() applicant!: Applicant;
	isString = isString;
	public isCollapsed = true;
	dangerStages = ['Junk', 'Unsuccessful'];
	currentLanguage = 'EN';
	candidateFullName = '';
	jobPostTitle = '';
	STAGE_ACTIONS = STAGE_ACTIONS;
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE = APPLICATION_PROCESS_LOGS_COMMENT_TYPE;
	isProcessLogCollapsed: { [key in number]: boolean } = {};
	canAccessApplicationHiringProcess = false;

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.candidateFullName = `${this.applicant?.jobseeker?.first_name} ${this.applicant?.jobseeker?.last_name}`;
		this.jobPostTitle =
			this.historyItem?.job_post?.translations?.[this.currentLanguage]?.title ||
			this.historyItem?.job_post?.basic_details?.title;
		this.canAccessApplicationHiringProcess = this.applicationHiringProcessAccess();
		this.translateCommentStageName();
	}

	getApplicationDetailsRoute({ applicationId }: { applicationId?: string }): string | null {
		if (!applicationId) {
			return null;
		}
		const url = `/admin/talent-acquisition/application-details/${applicationId}`;
		window.open(url, '_blank');
		return url;
	}

	translateField(item?: Stage): string {
		return (
			item?.translations?.[this.currentLanguage]?.job_post ||
			item?.translations?.[this.currentLanguage]?.job_seeker ||
			item?.translations?.[this.currentLanguage]?.name ||
			''
		);
	}

	// to translate the stages name back with stage comments in proccess logs
	// TODO: to be unify with [HYR-5032] ticket solution
	translateCommentStageName(): void {
		this.historyItem.process_logs = this.historyItem.process_logs.map(processLog => {
			return {
				...processLog,
				comments: processLog.comments.map(processLogComment => {
					return {
						...processLogComment,
						comment: processLogComment.comment.map(commentItem => {
							return (
								this.getStage({ targetStageName: commentItem })?.translations?.[this.currentLanguage]
									.name || commentItem
							);
						}),
					};
				}),
			};
		});
	}

	getStage({ targetStageName }: { targetStageName: string }): Stage | undefined {
		return this.historyItem?.job_post?.stages_clone?.find(
			({ name }) => name?.toLowerCase() === targetStageName?.toLowerCase(),
		);
	}

	applicationHiringProcessAccess(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		);
	}

	customComments({ comment, stage }: { comment: Comment; stage: Stage }): string {
		if (isString(comment?.comment)) {
			return this.translateService.instant(comment.comment);
		} else {
			const arrayOfComments = comment?.comment
				.filter(commentValue => {
					return commentValue;
				})
				.map((item: string) => {
					return this.getTranslatedAndFormattedComment({ item, stage });
				});
			return arrayOfComments.join(' ');
		}
	}
	getTranslatedAndFormattedComment({ item, stage }: { item: string; stage: Stage }): string {
		return (
			this.transformDate(
				this.translateService.instant(item, {
					stageName: this.translateField(stage),
					job_title: this.jobPostTitle,
					candidate_name: this.candidateFullName,
				}),
				'd MMM, y',
			) || ''
		);
	}
	getCommentAsArray({ comment }: { comment: string | string[] }): string[] {
		return Array.isArray(comment) ? comment : [comment];
	}
	transformDate(data: string, format: string) {
		const localizedDatePipe = new LocalizedDatePipe(this.translateService);
		return transformDate(data, format, localizedDatePipe);
	}
	customCandidateSentToStage(...args: string[]): string {
		return args.join(' ');
	}
	processLogCollapsedChange(index: number): void {
		this.isProcessLogCollapsed[index] = !this.isProcessLogCollapsed[index];
	}
	hasStageInfo(processLog: ProcessLog): boolean {
		return !!processLog?.checklist?.length;
	}
}
