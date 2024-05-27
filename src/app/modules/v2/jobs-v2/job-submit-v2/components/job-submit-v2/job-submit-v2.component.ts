import { Component, OnDestroy, OnInit } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import { FormGroup } from '@angular/forms';
import { CheckIfFieldIsShownType, JobSubmitField, JobSubmitSchema, ShowWhen } from '@shared/models/job-submit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-job-submit-v2',
	templateUrl: './job-submit-v2.component.html',
	styleUrls: ['./job-submit-v2.component.scss'],
})
export class JobSubmitV2Component implements OnInit, OnDestroy {
	jobSubmitSchema?: JobSubmitSchema;
	form = new FormGroup({});
	utils = this.jobSubmitServiceV2.utils;
	websiteSettings!: WebsiteSettings;
	constructor(
		public jobSubmitServiceV2: JobSubmitV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private activatedRoute: ActivatedRoute,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {
		this.jobSubmitServiceV2.assignSuggestedJob({ activatedRoute: this.activatedRoute });
		this.jobSubmitServiceV2.initPermissions();
		this.activatedRoute.paramMap.subscribe(param => {
			this.jobSubmitServiceV2.setJobId({ jobId: param.get('id') as string });
			if (this.jobSubmitServiceV2.jobId) {
				this.activatedRoute.queryParams.subscribe(queryParams => {
					this.jobSubmitServiceV2.checkJobType({ queryStrings: queryParams });
				});
			} else {
				this.jobSubmitServiceV2.checkJobType({});
			}
			if (this.jobSubmitServiceV2.jobId) {
				this.jobSubmitServiceV2
					.loadData({
						queryParams: this.activatedRoute.snapshot.queryParams,
						jobId: this.jobSubmitServiceV2.jobId,
					})
					.subscribe(() => {
						this.jobSubmitSchema = this.jobSubmitServiceV2.loadSchema();
					});
			} else {
				this.jobSubmitSchema = this.jobSubmitServiceV2.loadSchema();
			}
		});
	}
	checkIfFieldShown({
		showWhenObject,
		websiteSettings,
		form,
		permissionHandlerKey,
	}: Omit<CheckIfFieldIsShownType, 'showWhenObject'> & { showWhenObject?: ShowWhen }): boolean {
		if (showWhenObject) {
			return this.jobSubmitServiceV2.utils.checkIfFieldIsShown({
				showWhenObject,
				websiteSettings,
				form,
			});
		} else if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}
	checkIfSectionShown({ permissionHandlerKey }: { permissionHandlerKey?: string }): boolean {
		if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}

	ngOnDestroy(): void {
		this.jobSubmitServiceV2.isFullDetails = false;
		this.jobSubmitServiceV2.mz = undefined;
		this.jobSubmitServiceV2.jobPost = undefined;
		this.jobSubmitSchema = undefined;
	}
	actionChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.actionChangedKey && this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]) {
			this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]({ $event, form: this.form });
		}
	}
}
