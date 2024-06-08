import { Component, OnDestroy, OnInit } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import {
	CheckIfFieldIsShownType,
	JobSubmitField,
	JobSubmitPrimarySection,
	JobSubmitSchema,
	ShowWhen,
} from '@shared/models/job-submit.model';
import { ActivatedRoute } from '@angular/router';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-job-submit-v2',
	templateUrl: './job-submit-v2.component.html',
	styleUrls: ['./job-submit-v2.component.scss'],
})
export class JobSubmitV2Component implements OnInit, OnDestroy {
	jobSubmitSchema?: JobSubmitSchema;
	form = this.jobSubmitServiceV2.form;
	utils = this.jobSubmitServiceV2.utils;
	constructor(public jobSubmitServiceV2: JobSubmitV2Service, private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		this.jobSubmitServiceV2.assignSuggestedJob({ activatedRoute: this.activatedRoute });
		this.jobSubmitServiceV2.initPermissions();
		this.activatedRoute.paramMap.subscribe(param => {
			this.jobSubmitServiceV2.setJobId({ jobId: param.get('id') as string });
			this.jobSubmitServiceV2.loadJobTemplateFields();

			if (this.jobSubmitServiceV2.jobId) {
				this.activatedRoute.queryParams.subscribe(queryParams => {
					this.jobSubmitServiceV2.checkJobType({ queryStrings: queryParams });
					this.jobSubmitServiceV2.loadButtonObject();
				});
				this.jobSubmitServiceV2
					.loadData({
						queryParams: this.activatedRoute.snapshot.queryParams,
						jobId: this.jobSubmitServiceV2.jobId,
					})
					.subscribe(() => {
						this.jobSubmitSchema = this.jobSubmitServiceV2.loadSchema();
						this.jobSubmitServiceV2.loadDependent({
							queryParams: this.activatedRoute.snapshot.queryParams,
						});
					});
			} else {
				this.jobSubmitServiceV2.checkJobType({});
				this.jobSubmitSchema = this.jobSubmitServiceV2.loadSchema();
				this.jobSubmitServiceV2.loadDependent({ queryParams: this.activatedRoute.snapshot.queryParams });
				this.jobSubmitServiceV2.loadButtonObject();
			}
		});
	}
	checkIfFieldShown({
		showWhenObject,
		form,
		permissionHandlerKey,
	}: Omit<CheckIfFieldIsShownType, 'showWhenObject' | 'websiteSettings'> & { showWhenObject?: ShowWhen }): boolean {
		if (showWhenObject) {
			return this.jobSubmitServiceV2.utils.checkIfFieldIsShown({
				showWhenObject,
				form,
				permissionHandlerKey,
			});
		}
		if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}
	checkIfSectionShown({
		permissionHandlerKey,
	}: {
		permissionHandlerKey?: string;
		mainSection?: JobSubmitPrimarySection;
	}): boolean {
		if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}

	ngOnDestroy(): void {
		this.jobSubmitServiceV2.form = new FormGroup({});
		this.jobSubmitServiceV2.isFullDetails = false;
		this.jobSubmitServiceV2.schema = undefined;
		this.jobSubmitServiceV2.jobPost = undefined;
		this.jobSubmitSchema = undefined;
	}
	actionChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.actionChangedKey && this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]) {
			this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]({ $event, form: this.form });
		}
	}
}
