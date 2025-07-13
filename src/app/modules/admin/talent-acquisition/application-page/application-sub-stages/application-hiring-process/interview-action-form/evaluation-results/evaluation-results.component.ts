import { Component, Input, OnChanges, OnInit, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewApprover, Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { EvaluationResultsService } from './evaluation-results.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InterviewListHistoryModalComponent } from '../interview-list-history-modal/interview-list-history-modal.component';
import { Router } from '@angular/router';
import { EvaluationResultsModalComponent } from './evaluation-results-modal/evaluation-results-modal.component';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
@Component({
	selector: 'hyr-evaluation-results',
	templateUrl: './evaluation-results.component.html',
	styleUrls: ['./evaluation-results.component.scss'],
})
export class EvaluationResultsComponent implements OnInit, OnChanges {
	@Input() evaluationResults: Evaluation[] = [];
	@Input() interviewsHistory: InterviewGETModel[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewers: Interviewer[] = [];
	@Input() application!: Applicant;
	@Input() showInterviewsHistory = true;
	@Output() averageScoreCalculated = new EventEmitter();
	@Input() interview?: InterviewGETModel;
	@Input() isEvaluationFormHistory = false;
	canViewEvaluation = false;
	allEvaluationResults: Evaluation[] = [];
	averageScore = 0;
	scoreFullMark = 5;
	evaluationFormLayoutContent = '';
	isRefillEvaluationEnabled = false;
	currentUserId = '';

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public evaluationResultsService: EvaluationResultsService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		public translateService: TranslateService,
		private websiteSettingService: WebsiteSettingsService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.currentUserId = this.currentUserService.getCurrentUserId();

		this.canViewEvaluation =
			this.router.url?.includes('jobs/shared-profile-action?action') ||
			this.router.url?.includes('jobs/shared-action?action') ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_SHARED_APPLICANTS_VIEW_VALUATION_FORM) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			!!this.interview?.approvers.some(
				(approver: InterviewApprover) => this.currentUserId === approver?.approver?._id,
			);
		this.loadWebsiteSetting();
		this.getActiveLayout();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.evaluationResults?.currentValue) {
			this.prepareAllEvaluationResultsArray();
		}
	}

	loadWebsiteSetting(): void {
		const websiteSettings = this.websiteSettingService.getWebsiteSettings();
		this.scoreFullMark = websiteSettings.evaluation_form_score;
		this.isRefillEvaluationEnabled = websiteSettings.evaluation_form_refill_enabled;
	}

	prepareAllEvaluationResultsArray(): void {
		// Called websiteSettings here , because this method is called before loadWebsiteSetting method
		this.scoreFullMark = this.websiteSettingService.getWebsiteSettings().evaluation_form_score;
		this.evaluationResults = this.evaluationResults?.filter(evaluation => evaluation.submitted);
		this.allEvaluationResults = [];
		this.averageScore = 0;
		this.evaluationResults.forEach(evaluationResult => {
			this.allEvaluationResults.push(evaluationResult);
			this.averageScore += evaluationResult.score;
		});
		if (this.evaluationResults.length) {
			this.averageScore = this.averageScore / this.evaluationResults.length;
			this.averageScore = (this.averageScore / 100.0) * this.scoreFullMark;
		}
		this.averageScoreCalculated.emit({ score: this.averageScore, scoreFullMark: this.scoreFullMark });
		this.interviewers?.forEach(interviewer => {
			if (
				!interviewer.listener &&
				!this.isEvaluationFormFilled({ interviewer }) &&
				!this.isEvaluationFormHistory
			) {
				// add the interviewers that didn't submit any evaluation yet
				const { first_name, middle_name, last_name } = interviewer.interviewer || {};
				this.allEvaluationResults.push({
					by: {
						_id: interviewer?.interviewer?._id || interviewer?.interviewer_group?.admins?.[0]?._id,
						first_name: first_name || this.talentAcquisitionService.getInterviewerLabel({ interviewer }),
						middle_name,
						last_name,
					},
					version: this.interview?.evaluation_version?.find(evaluation =>
						this.talentAcquisitionService.isEvaluationFormFilled({
							evaluatedBy: evaluation.on_behalf._id || evaluation.by,
							interviewer,
						}),
					)
						? 2
						: 1,
				} as Evaluation);
			}
		});
	}

	isEvaluationFormFilled({ interviewer }: { interviewer: Interviewer }): boolean {
		return this.evaluationResults.some(evaluationResult =>
			this.talentAcquisitionService.isEvaluationFormFilled({
				evaluatedBy: evaluationResult?.on_behalf?._id || evaluationResult?.by?._id,
				interviewer,
			}),
		);
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	calculateScore(score: number): number | undefined {
		if (score) {
			return (score / 100.0) * this.scoreFullMark;
		}
		return undefined;
	}

	openInterviewHistoryModal(): void {
		const modal = this.modalService.open(InterviewListHistoryModalComponent, {
			size: 'xl',
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.interviewsHistory = this.interviewsHistory;
		modal.componentInstance.evaluationResults = this.evaluationResults;
		modal.componentInstance.jobPost = this.jobPost;
		modal.componentInstance.interviewers = this.interviewers;
		modal.componentInstance.application = this.application;
		modal.result.then(
			() => {},
			() => {},
		);
	}

	openEvaluationHistory(evaluation: Evaluation): void {
		this.evaluationResultsService
			.getEvaluationFormsHistory({ interviewId: this.interview?._id || '', interviewerId: evaluation.by._id })
			.subscribe(data => {
				const modal = this.modalService.open(EvaluationResultsModalComponent, {
					size: 'xl',
					centered: true,
					scrollable: true,
					windowClass: 'modal-dialog-scrollable',
				});
				modal.componentInstance.title = 'talent_acquisition.evaluation_form_history';
				modal.componentInstance.isEvaluationFormHistory = true;
				modal.componentInstance.evaluationResults = data;
				modal.componentInstance.jobPost = this.jobPost;
				modal.componentInstance.interviewers = this.interviewers;
				modal.componentInstance.application = this.application;
				modal.componentInstance.interview = this.interview;
				modal.result.then(
					() => {},
					() => {},
				);
			});
	}
}
