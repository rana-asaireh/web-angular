import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EvaluationFormService } from '@modules/admin/evaluation-form/evaluation-form.service';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobSeeker } from '@shared/models/applicant';
import {
	Category,
	EvaluationMarkingCriterion,
	EvaluationSubmitModel,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { downloadPdf, print } from '@shared/utilities/print';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-evaluation-form-layout-preview-modal',
	templateUrl: './evaluation-form-layout-preview-modal.component.html',
	styleUrls: ['./evaluation-form-layout-preview-modal.component.scss'],
})
export class EvaluationFormLayoutPreviewModalComponent implements OnInit {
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
	@Input() isSubmitted = false;
	submitting = false;
	score = 0;
	scoreFullMark = 5;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.view_evaluation',
		isSubmitButtonShown: false,
		withPadding: false,
	};

	constructor(
		public modal: NgbActiveModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private evaluationFormService: EvaluationFormService,
		private modalService: NgbModal,
		private websiteSettingsService: WebsiteSettingsService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		const { evaluation_form_score } = this.websiteSettingsService.getWebsiteSettings();
		this.scoreFullMark = evaluation_form_score;
		this.score = this.totalScore;
	}

	print(): void {
		print({ areaIdName: 'evaluation-form' });
	}

	submitEvaluationForm(submit: boolean): void {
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
				modalReference.componentInstance.confirmationType = 'submit';
				modalReference.componentInstance.formSubmitted.subscribe(() => {
					this.submitting = true;
					setTimeout(() => {
						this.submitEvaluationRequest(submit);
					}, 0);
				});
			}
		} else {
			this.submitEvaluationRequest(submit);
		}
	}

	submitEvaluationRequest(submit: boolean): void {
		if (this.interviewId && this.evaluationFormName) {
			this.submitting = true;
			// submit evaluation form
			const evaluationData = this.evaluationFormService.formatSubmitEvaluationData(
				this.form.value,
				this.recommendationOptions,
				this.evaluationFormName,
				this.categories,
				this.markingCriteria,
			);
			evaluationData.submitted = submit;
			if (submit) {
				downloadPdf({ areaIdName: 'evaluation-form' })
					.then(blob => {
						this.filesService
							.uploadFile(
								new File([blob], `${this.candidateName}_${this.evaluationFormName}_evaluation.pdf`, {
									type: 'application/pdf',
								}),
							)
							.subscribe(
								({ file_key }) => {
									evaluationData.evaluation_file = file_key;
									this.submitEvaluation(this.interviewId, evaluationData);
								},
								() => {
									this.submitting = false;
								},
							);
					})
					.catch(() => {
						this.submitting = false;
					});
			} else {
				this.submitEvaluation(this.interviewId, evaluationData);
			}
		} else {
			this.submitting = false;
		}
	}

	submitEvaluation(interviewId: string, evaluationData: EvaluationSubmitModel): void {
		this.talentAcquisitionService.submitSurvey(interviewId, evaluationData).subscribe(
			() => {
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
				this.submitting = false;
				this.modal.close();
			},
			() => {
				this.submitting = false;
			},
		);
	}

	totalScoreEvent(totalScore: number): void {
		this.score = totalScore;
	}
}
