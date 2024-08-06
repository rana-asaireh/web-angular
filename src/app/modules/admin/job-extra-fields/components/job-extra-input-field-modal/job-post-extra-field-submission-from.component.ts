import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { JobExtraFieldInput, JobExtraFieldItem } from '@shared/models/job-extra-fields.model';
import { ActivatedRoute, Router } from '@angular/router';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';

@Component({
	selector: 'hyr-job-post-extra-field',
	templateUrl: './job-post-extra-field-submission-from.component.html',
	styleUrls: ['./job-post-extra-field-submission-from.component.scss'],
})
export class JobPostExtraFieldSubmissionFromComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	isImportable: DynamicInput = {
		key: 'is_importable',
		label: 'settings.extra_fields.is_importable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isExportable: DynamicInput = {
		key: 'is_exportable',
		label: 'settings.extra_fields.is_exportable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isVisibleForJobSeeker: DynamicInput = {
		key: 'visible_to_jobseeker',
		label: 'settings.extra_fields.visible_to_jobseeker',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	extraFieldItemId = '';
	isSubmiting = false;
	jobExtraFieldItem?: JobExtraFieldItem;
	isLoading = true;

	constructor(
		public activeModal: NgbActiveModal,
		private inputBuilderService: InputBuilderService,
		private route: ActivatedRoute,
		private jobExtraFieldsService: JobExtraFieldsService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe(params => {
			this.extraFieldItemId = params.get('id') as string;
			this.extraFieldItemId ? this.getExtraFieldItem() : (this.isLoading = false);
		});
	}

	getExtraFieldItem(): void {
		this.jobExtraFieldsService.getItem(this.extraFieldItemId).subscribe(
			jobExtraFieldItem => {
				this.jobExtraFieldItem = jobExtraFieldItem;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	generateJobExtraFieldPayload(): JobExtraFieldInput {
		const formValues = this.formGroup.value;
		return {
			...this.inputBuilderService.formatPayLoad(this.formGroup, this.jobExtraFieldItem),
			is_exportable: !!formValues.is_exportable,
			is_importable: !!formValues.is_importable,
			visible_to_jobseeker: !!formValues.visible_to_jobseeker,
		};
	}

	submitInput(): void {
		this.isSubmiting = true;
		this.formGroup.markAllAsTouched();
		const formData: JobExtraFieldInput = this.generateJobExtraFieldPayload();
		if (this.extraFieldItemId) {
			this.jobExtraFieldsService.update(formData, this.extraFieldItemId).subscribe(
				() => {
					this.onActionSuccess({ message: 'settings.extra_fields.extra_field_updated_successfully' });
				},
				() => {
					this.isSubmiting = false;
				},
			);
		} else {
			this.jobExtraFieldsService.create(formData).subscribe(
				() => {
					this.onActionSuccess({
						message: 'settings.extra_fields.extra_field_added_successfully',
					});
				},
				() => {
					this.isSubmiting = false;
				},
			);
		}
	}

	onActionSuccess({ message }: { message: string; value?: string }): void {
		this.toastService.show(this.translateService.instant(message), {
			classname: 'bg-success text-light',
		});
		setTimeout(() => {
			this.router.navigate(['/admin/job-extra-fields']);
		}, REDIRECT_AFTER_TIME);
	}
}
