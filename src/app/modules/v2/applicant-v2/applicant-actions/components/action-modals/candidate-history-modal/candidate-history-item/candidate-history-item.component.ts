import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { StageObj } from '@shared/models/process-logs.model';
import { Stage } from '@shared/models/stages.model';
import { isString } from '@shared/utilities/string';
import { Comment } from '@shared/models/team-feeds.model';
import { ApplicantHistory } from '@shared/models/applicant-history';
import { STAGE_ACTIONS } from '@shared/constants/stages';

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

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.candidateFullName = `${this.applicant?.jobseeker?.first_name} ${this.applicant?.jobseeker?.last_name}`;
		this.jobPostTitle =
			this.historyItem?.job_post?.translations?.[this.currentLanguage]?.title ||
			this.historyItem?.job_post?.basic_details?.title;
		this.translateCommentStageName();
	}

	translateField(item: any): string {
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
		this.historyItem.stages = this.historyItem.stages?.map((stage: StageObj) => {
			return {
				...stage,
				comments: stage.comments?.map(stageComment => {
					return {
						...stageComment,
						comment: isString(stageComment?.comment)
							? stageComment.comment
							: stageComment?.comment?.map(commentItem => {
									return (
										this.getStage(commentItem)?.translations?.[this.currentLanguage].name ||
										commentItem
									);
							  }),
					};
				}),
			};
		});
	}

	getStage(stageName: string): Stage | undefined {
		return this.applicant?.job_post?.stages_clone?.find(
			stage => stage?.name?.toLowerCase() === stageName?.toLowerCase(),
		);
	}
	customComments(comment: Comment, stageName: string): string {
		if (isString(comment?.comment)) {
			return this.translateService.instant(
				comment.comment,
				stageName === 'Applied' && {
					job_title: this.jobPostTitle,
					candidate_name: this.candidateFullName,
				},
			);
		} else {
			const arrayOfComments = comment?.comment
				.filter(commentValue => {
					return commentValue;
				})
				.map((item: string) => {
					return this.translateService.instant(item, { stageName: this.translateField(stageName) });
				});
			return arrayOfComments.join(' ');
		}
	}

	customCandidateSentToStage(...args: string[]): string {
		return args.join(' ');
	}
}
