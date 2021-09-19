import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import { Observable } from 'rxjs';
import { AgencyService } from '../../services/agency.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;
	bulkCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});

	constructor(
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		public agenciesService: AgencyService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			validation: { required: false },
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agenciesService.validateCvsFile(file, this.sharedJob.job_post._id);
				},
				classes: 'w-100',
			},
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
		translateDropDownField(this.sharedJob.job_post.extra_details.job_country);
		translateDropDownField(this.sharedJob.job_post.extra_details.job_city);
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.sharedJob.job_post._id }]);
	}
}
