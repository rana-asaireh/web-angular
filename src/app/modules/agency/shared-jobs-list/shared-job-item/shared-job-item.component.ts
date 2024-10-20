import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { USER_TYPES } from '@shared/constants/users';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, Subscription } from 'rxjs';
import { AgencyService } from '../../services/agency.service';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit, OnDestroy {
	@Input() sharedJob!: AgencySharedJob;
	@Input() agency = '';
	@Output() cvAdded = new EventEmitter();
	bulkCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});
	isAdmin = false;
	websiteSettings: WebsiteSettings | undefined;
	USER_TYPES = USER_TYPES;
	currentUserLanguage = '';
	agencyCandidateProtectedWorkFlow = false;
	subscriptions: Subscription[] = [];

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		public agenciesService: AgencyService,
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		public translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			validation: { required: false },
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				fileUploadType: 'as-button',
				buttonClasses: 'btn-primary w-100',
				fileUploadBtnSize: 'btn-md',
				showPreviewContainer: false,
				block: true,
				fileUploadBtnIcon: 'ri-file-copy-2-line',
				withoutUploadPrefix: true,
				showValidationMsg: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agenciesService.validateCvsFile(
						this.agencyCandidateProtectedWorkFlow,
						file,
						this.sharedJob.job_post._id,
					);
				},
			},
		});
		this.subscriptions.push(
			this.agenciesService.getCallBulk.subscribe(() => {
				this.handelStatistics();
			}),
		);
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);

		this.isAdmin = this.currentUserService.getUserType() === USER_TYPES.ADMIN;
		this.getWebsiteSettings();
	}

	uploadCVClicked(): void {
		this.agenciesService
			.openApplyToJobModal({ jobId: this.sharedJob?.job_post?._id, isAdmin: this.isAdmin })
			.then(() => {
				this.agenciesService.statisticsSubject.next();
				this.cvAdded.emit();
			});
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.agencyCandidateProtectedWorkFlow = this.websiteSettings.apply_new_agency_work_flow;
	}

	handelStatistics(): void {
		this.subscriptions.push(this.agenciesService.getAgencyStatistics(this.sharedJob.agency._id).subscribe());
	}

	ngOnDestroy(): void {
		this.subscriptions.forEach((sub: Subscription) => sub.unsubscribe());
	}
}
