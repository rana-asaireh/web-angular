import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import {
	DEFAULT_DATE_TIME_FORMAT,
	DEFAULT_EVALUATION_FORM_SCORE,
	EVALUATION_APPROVAL_STATUS,
} from '@shared/constants/general';
import {
	Category,
	EvaluationContentToBeViewed,
	EvaluationMarkingCriterion,
	EvaluationSubmitModel,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { InterviewApprover, InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { print } from '@shared/utilities/print';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { DatePipe } from '@angular/common';
import { JobSeeker } from '@shared/models/applicant';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormService } from '../../../evaluation-form.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-evaluation-form-layout-preview',
	templateUrl: './evaluation-form-layout-preview.component.html',
	styleUrls: ['./evaluation-form-layout-preview.component.scss'],
	providers: [DatePipe],
})
export class EvaluationFormLayoutPreviewComponent implements OnInit {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() content = '';
	@Input() candidateName = '';
	@Input() candidate_reference_no = '';
	@Input() position_id = 0;
	@Input() position_title = '';
	@Input() level = '';
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] = [];
	@Input() evaluationFormName = '';
	@Input() interviewId = '';
	@Input() themeContent = '';
	@Input() showComment!: boolean;
	@Input() layoutVariables: { [key: string]: string } = {};
	@Input() interviewers: Interviewer[] = [];
	@Input() isApproverView = false;
	@Input() interview?: InterviewGETModel;
	@Input() jobseeker?: JobSeeker;
	@Output() scoreChanged = new EventEmitter<number>();
	score = 0;
	contentToBeViewed?: EvaluationContentToBeViewed = undefined;
	scoreFullMark = 5;
	evaluationFormScore!: number;
	hideQuestionWeight = false;
	fullNamePipe = new FullNamePipe();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.view_evaluation',
		isSubmitButtonShown: false,
		withPadding: false,
	};

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		public modal: NgbActiveModal,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private datePipe: DatePipe,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private evaluationFormService: EvaluationFormService,
		private modalService: NgbModal,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		const {
			evaluation_form_score,
			enable_line_score_evaluation_form,
			company_name,
			hide_evaluation_question_weight,
			evaluation_form_general_comments_required,
		} = this.websiteSettingsService.getWebsiteSettings();
		this.scoreFullMark = evaluation_form_score;
		this.evaluationFormScore = enable_line_score_evaluation_form
			? this.scoreFullMark
			: DEFAULT_EVALUATION_FORM_SCORE;
		if (this.content) {
			this.genarateContent({ company_name });
		}
		if (this.layoutVariables) {
			Object.keys(this.layoutVariables).forEach(field => {
				this.content = this.content.replace('${' + field + '}', this.layoutVariables[field]);
			});
		}
		this.hideQuestionWeight =
			!this.isApproverView &&
			hide_evaluation_question_weight &&
			!!this.interviewers.find(interviewer =>
				this.talentAcquisitionService.isUserCurrentInterviewer({ interviewer }),
			);
		this.contentToBeViewed = {
			content: this.content,
			inputs: {
				categories: this.categories,
				form: this.form,
				isPreview: this.isPreview,
				formValue: this.formValue,
				disableForm: this.disableForm,
				totalScore: this.totalScore,
				markingCriteria: this.markingCriteria,
				recommendationOptions: this.recommendationOptions,
				evaluationFormName: this.evaluationFormName,
				interviewId: this.interviewId,
				themeContent: this.themeContent,
				scoreFullMark: this.scoreFullMark,
				evaluationFormScore: this.evaluationFormScore,
				showComment: this.showComment,
				hideQuestionWeight: this.hideQuestionWeight,
				evaluationFormGeneralCommentsRequired: evaluation_form_general_comments_required,
			},
		};
		this.score = this.totalScore;
	}

	genarateContent({ company_name }: { company_name: string }) {
		const translationRegex = /\[(([^\]]+)|(R))*\]/gm;
		const { job_post } = this.interview || {};
		const { basic_details, extra_details } = job_post || {};
		this.content = `
		<div class="p-4">
			 ${this.content
					.replace(/\$\{company_name\}/g, `<div class="w-100 justify-content-center"> ${company_name} </div>`)
					.replace(
						/\$\{content\}/g,
						'<div class="mx-n4"><hyr-standard-evaluation-form></hyr-standard-evaluation-form></div>',
					)
					.replace(/\$\{candidate_name\}/g, `<div>${this.candidateName}</div>`)
					.replace(
						/\$\{interviewers\}/g,
						`<div>${this.talentAcquisitionService
							.getInterviewersNames({ interviewers: this.interviewers })
							.join(this.translateService.instant('others.comma_v4'))}</div>`,
					)
					.replace(/\$\{list_of_approvers\}/g, this.generateApproversTable())
					.replace(/\$\{candidate_reference_no\}/g, `<div >${this.candidate_reference_no}</div>`)
					.replace(/\$\{position_id\}/g, `<div >${this.position_id}</div>`)
					.replace(/\$\{position_title\}/g, `<div >${this.position_title}</div>`)
					.replace(/\$\{level\}/g, `<div >${this.level}</div>`)
					.replace(
						/\$\{Job_Title\}/g,
						`<div >${this.getFieldTranslation.transform(job_post, 'title') || basic_details?.title}</div>`,
					)
					// this variable is for getting last selected organization unit
					.replace(
						/\$\{Department\}/g,
						`<div >${this.getFieldTranslation.transform(
							basic_details?.org_structure_units?.slice(-1)?.[0],
							'name',
						)}</div>`,
					)
					.replace(
						/\$\{Sector\}/g,
						`<div >${this.getFieldTranslation.transform(extra_details?.sector, 'job_post')}</div>`,
					)
					.replace(
						/\$\{Candidate_Application_Id\}/g,
						`<div >${this.interview?.job_application?.application_reference_id || ''}</div>`,
					)
					// This variable is for getting last selected salary scale unit
					.replace(
						/\$\{Job_Grade\}/g,
						`<div >${this.getFieldTranslation.transform(
							extra_details?.salary_scale_units?.slice(-1)?.[0],
							'name',
						)}</div>`,
					)
					.replace(
						/\$\{Saudi_ID\}/g,
						this.jobseeker?.custom_fields?._saudi_id_text_input_float ||
							this.jobseeker?.custom_fields?.additional_details_?.[0]
								?.national_id_or_passport_text_input ||
							'',
					)
					.replace(
						/\$\{logo\}/g,
						'<hyr-logo class="d-flex w-100 justify-content-center border-top border-bottom py-3"></hyr-logo>',
					)
					.replace(/\<table\>/g, '<table style="display:table;width:100%;border-style:hidden">')
					// This is for to translate values inside the template
					.replace(translationRegex, (_, inside) => this.translateService.instant(inside))}
		</div>`;
	}

	generateApproversTable(): string {
		if (
			!this.interview?.approvers?.length ||
			!this.interview?.approvers?.some(approver => approver.status === EVALUATION_APPROVAL_STATUS.ACCEPTED)
		) {
			return '';
		}

		let approversTable = `<table class="table table-bordered"><tr><th>${this.translateService.instant(
			'talent_acquisition.approver_name',
		)}</th><th>${this.translateService.instant('talent_acquisition.date')}</th></tr>`;

		approversTable += this.interview.approvers.reduce((table: string, approver: InterviewApprover) => {
			if (approver.status === EVALUATION_APPROVAL_STATUS.ACCEPTED) {
				return (
					table +
					`<tr><td>${approver.approver?.full_name}</td><td>${this.datePipe.transform(
						approver.at,
						DEFAULT_DATE_TIME_FORMAT,
						undefined,
						this.currentUserService.getCurrentLanguage()?.toLowerCase(),
					)}</td></tr>`
				);
			}

			return table;
		}, '');

		approversTable += '</table>';
		return approversTable;
	}

	print(): void {
		print({ areaIdName: 'evaluation-form' });
	}

	submitEvaluationForm({ submit }: { submit: boolean }): void {
		const haveFreeQuestionsUniqueName = this.evaluationFormService.isFreeQuestionsNamesValid(
			this.categories,
			this.form,
		);
		if (!haveFreeQuestionsUniqueName) {
			this.toastService.show(this.translateService.instant('talent_acquisition.free_questions_name_unique'), {
				classname: 'bg-danger text-light',
			});
		} else if (submit) {
			this.form.markAllAsTouched();
			scrollToFirstInvalidControl();
			if (this.form.valid) {
				const modalReference = this.modalService.open(ModalComponent);
				modalReference.componentInstance.header = this.translateService.instant(
					'talent_acquisition.submit_evaluation_confirmation_header',
				);
				modalReference.componentInstance.body = this.translateService.instant(
					'talent_acquisition.submit_evaluation_confirmation_body',
				);
				modalReference.componentInstance.confirmationType = 'submit';

				modalReference.result.then(
					() => {
						this.submitEvaluationRequest({ submit });
					},
					() => {},
				);
			}
		} else {
			this.submitEvaluationRequest({ submit });
		}
	}

	submitEvaluationRequest({ submit }: { submit: boolean }): void {
		if (this.interviewId && this.evaluationFormName) {
			// submit evaluation form
			const evaluationData = this.evaluationFormService.formatSubmitEvaluationData(
				this.form.value,
				this.recommendationOptions,
				this.evaluationFormName,
				this.categories,
				this.markingCriteria,
			);
			evaluationData.submitted = submit;
			this.submitEvaluation({ interviewId: this.interviewId, evaluationData });
		}
	}

	submitEvaluation({
		interviewId,
		evaluationData,
	}: {
		interviewId: string;
		evaluationData: EvaluationSubmitModel;
	}): void {
		this.talentAcquisitionService.submitSurvey(interviewId, evaluationData).subscribe(() => {
			this.toastService.show(
				this.translateService.instant(
					evaluationData.submitted
						? 'talent_acquisition.evaluation_submitted_successfully'
						: 'talent_acquisition.evaluation_draft_saved_successfully',
				),
				{
					classname: 'bg-success text-light',
				},
			);
			this.modal.close();
		});
	}

	totalScoreEvent(totalScore: number): void {
		this.score = totalScore;
		this.scoreChanged.emit(this.score);
	}
}
