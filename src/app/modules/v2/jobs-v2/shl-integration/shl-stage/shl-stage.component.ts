import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ShlIntegrationService } from '../shl-integration.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { ShlIntegrationItem } from '../models/shl.interface';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-shl-stage',
	templateUrl: './shl-stage.component.html',
	styleUrls: ['./shl-stage.component.scss'],
})
export class ShlStageComponent implements OnInit {
	@Input() applicantId = '';
	@Input() shlIntegration!: ShlIntegrationItem[] | undefined;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	formGroup: FormGroup = new FormGroup({});
	assessmentPackages: DynamicInput = {
		key: 'assessment_package',
		label: 'technical_settings.shl.assessment_packages',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
	};
	assessments: { _id: string; option: string }[] = [];
	isLoading = false;

	constructor(
		private shlIntegrationService: ShlIntegrationService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getAssessmentsPackages();
	}

	getAssessmentsPackages(): void {
		this.shlIntegrationService.getAssessmentsPackages().subscribe(result => {
			this.assessments = result.map((assessment: string) => ({
				_id: assessment,
				option: assessment,
			}));

			this.assessmentPackages = {
				...this.assessmentPackages,
				options: this.assessments,
			};
		});
	}

	getSelectedAssessment(): string {
		return this.formGroup.get('assessment_package')?.value;
	}

	inviteApplicant(): void {
		const assessmentPackage = this.getSelectedAssessment();

		if (assessmentPackage) {
			this.isLoading = true;
			this.shlIntegrationService
				.inviteApplicant({
					applicantId: this.applicantId,
					assessmentPackage,
				})
				.subscribe({
					next: () => {
						this.toastService.showToastMessage({
							message: this.translateService.instant(
								'technical_settings.shl.applicant_invited_successfully',
							),
						});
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
