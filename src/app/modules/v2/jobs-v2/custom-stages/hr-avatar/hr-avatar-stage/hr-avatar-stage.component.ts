import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { HrAvatarIntegrationItemResponse, HrAvatarIntegrationStatusResult } from '../models/hr-avatar.interface';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { HrAvatarIntegrationService } from '../hr-avatar-integration.service';

@Component({
	selector: 'hyr-hr-avatar-stage',
	templateUrl: './hr-avatar-stage.component.html',
	styleUrls: ['./hr-avatar-stage.component.scss'],
})
export class HrAvatarStageComponent implements OnChanges {
	@Input() applicantId = '';
	@Input() stageId = '';
	@Input() editableMode = false;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	formGroup: FormGroup = new FormGroup({});
	assessmentPackages: DynamicInput = {
		key: 'assessment_package',
		label: 'technical_settings.hr_avatar_integration.assessment_packages',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
	};
	isLoading = false;
	assessmentStatusResult!: HrAvatarIntegrationStatusResult;

	constructor(
		private hrAvatarIntegrationService: HrAvatarIntegrationService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnChanges(): void {
		this.getAssessmentStatus();
	}

	getAssessments(): void {
		let assessments = [];
		this.hrAvatarIntegrationService.getAssessments().subscribe(result => {
			assessments = result.map((assessment: HrAvatarIntegrationItemResponse) => ({
				_id: assessment.TestId,
				value: assessment.TestId,
				option: assessment.TestName,
			}));

			this.assessmentPackages = {
				...this.assessmentPackages,
				options: assessments,
			};
		});
	}

	getAssessmentStatus(): void {
		this.hrAvatarIntegrationService
			.getAssessmentsStatus({ applicantId: this.applicantId, stageId: this.stageId })
			.subscribe(result => {
				this.assessmentStatusResult = result;
				if (!this.assessmentStatusResult?.AssessmentResult) {
					this.getAssessments();
				}
			});
	}

	getSelectedAssessmentValue(): string {
		return this.formGroup.get('assessment_package')?.value;
	}

	submitAssessment(): void {
		const assessmentPackage = this.getSelectedAssessmentValue();

		if (assessmentPackage) {
			this.isLoading = true;
			this.hrAvatarIntegrationService
				.submitAssessment({
					applicantId: this.applicantId,
					assessmentPackage,
				})
				.subscribe({
					next: () => {
						this.toastService.showToastMessage({
							message: this.translateService.instant(
								'technical_settings.hr_avatar_integration.assessment_submitted_successfully',
							),
						});
						this.getAssessmentStatus();
						this.refreshApplicant.emit();
						this.isLoading = false;
					},
					error: () => {
						this.isLoading = false;
					},
				});
		}
	}
}
