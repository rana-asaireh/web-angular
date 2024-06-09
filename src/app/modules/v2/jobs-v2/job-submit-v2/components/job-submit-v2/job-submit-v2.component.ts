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
import { JOB_SUGGESTION_ACTION } from '@shared/constants/general';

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
						this.jobSubmitServiceV2.utils.actionHandler.checkForInviewsStage({
							stages: this.jobSubmitServiceV2.jobPost?.stages_clone,
						});
						if (
							this.jobSubmitServiceV2.isDisabled &&
							this.jobSubmitServiceV2.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
						) {
							this.form?.disable();
						}
					});
			} else {
				this.jobSubmitServiceV2.checkJobType({});
				this.jobSubmitSchema = this.jobSubmitServiceV2.loadSchema();
				this.jobSubmitServiceV2.loadDependent({ queryParams: this.activatedRoute.snapshot.queryParams });
				this.jobSubmitServiceV2.loadButtonObject();
				this.jobSubmitServiceV2.utils.actionHandler.checkForInviewsStage({
					stages: this.jobSubmitServiceV2?.jobPost?.stages_clone,
				});
				if (
					this.jobSubmitServiceV2.isDisabled &&
					this.jobSubmitServiceV2.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
				) {
					this.form?.disable();
				}
				if (this.jobSubmitServiceV2.checkIfCantEditBeforePublish()) {
					// If jobExpiryDate Exists(because its required to be filled) ,then full details is filled before.
					if (
						this.jobSubmitServiceV2?.isFullDetails &&
						this.jobSubmitServiceV2.jobPost &&
						this.jobSubmitServiceV2.jobPost?.extra_details.expiry_date
					) {
						this.form?.disable();
						this.form.get('start_date')?.enable();
						this.form.get('expiry_date')?.enable();
						this.form.get('joining_date')?.enable();
						this.form.get('immediately')?.enable();
					} else {
						// Basic will be disabled if  full details is not filled
						this.form?.get('job_code')?.disable();
						this.form?.get('job_template')?.disable();
						this.form?.get('orgStructure')?.disable();
						this.form?.get('recruiters')?.disable();
						this.form?.get('number_of_vacancies')?.disable();
						this.form?.get('budgeted')?.disable();
					}
				}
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
		this.jobSubmitServiceV2.selectedOrgStructure = '';
	}
	actionChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.actionChangedKey && this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]) {
			this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]({ $event, form: this.form });
		}
	}
}
