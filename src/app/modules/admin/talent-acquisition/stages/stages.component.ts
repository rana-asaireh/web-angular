import { Component, OnInit } from '@angular/core';
import { Stage } from '@shared/models/stage';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Applicants } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public modalService: NgbModal,
	) {}

	stagesList: Stage[] = [];
	applicantsList!: Applicants;
	jobId = '';
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	activeStage: string | undefined;
	defaultCurrency = '';

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			this.getStagesList(this.jobId);
			this.getApplicantsList(this.jobId);
		});
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	getStagesList(jobId: string): void {
		this.talentAcquisitionService.getStagesList(jobId).subscribe((data: Stage[]) => {
			this.stagesList = data;
		});
	}

	stageSelected(stage: Stage): void {
		this.activeStage = stage._id;
		this.getApplicantsList(this.jobId, this.activeStage);
	}

	getApplicantsList(jobId: string, stageId: string = '', page: number = 1): void {
		this.talentAcquisitionService.getApplicantsList(jobId, stageId, page).subscribe((data: any) => {
			this.applicantsList = data as Applicants;
			this.setPagination(1, data.totalDocs, data.limit);
		});
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getApplicantsList(this.jobId, this.activeStage, page);
	}

	cvUploaded(formData: any): void {
		if (this.jobId) {
			formData.cvs = [
				{
					file: formData.cv,
					default: true,
				},
			];

			const candidateCvData = {
				jobseeker: formData,
				job_post: this.jobId,
			};

			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				this.closeModal();
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
