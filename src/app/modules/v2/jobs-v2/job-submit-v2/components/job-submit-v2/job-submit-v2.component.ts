import { Component, OnDestroy, OnInit } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import {
	CheckIfFieldIsShownType,
	JobSubmitField,
	JobSubmitPrimarySection,
	JobSubmitSchema,
	PrimaryFieldsGroups,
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
	jobSubmitForm = this.jobSubmitServiceV2.jobSubmitForm;
	constructor(public jobSubmitServiceV2: JobSubmitV2Service, private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		this.jobSubmitServiceV2.assignSuggestedJob({ activatedRoute: this.activatedRoute });
		this.jobSubmitServiceV2.initPermissions();
		this.activatedRoute.paramMap.subscribe(param => {
			this.jobSubmitServiceV2.setJobId({ jobId: param.get('id') as string });
			this.jobSubmitServiceV2.getExcludedIncludedFields();

			this.jobSubmitServiceV2.jobId ? this.handleUpdateJob() : this.handleAddJob();
		});
	}
	checkIfFieldShown({
		showWhenObject,
		form,
		permissionHandlerKey,
		fieldGroup,
	}: Omit<CheckIfFieldIsShownType, 'showWhenObject' | 'websiteSettings'> & {
		showWhenObject?: ShowWhen;
		fieldGroup: PrimaryFieldsGroups;
	}): boolean {
		let visibilityStatus = fieldGroup.primaryFields.some(primaryField => {
			if (primaryField.children?.length) {
				return primaryField.children.some(childField => {
					return this.jobSubmitServiceV2.utils.checkVisibilityStatus({ fieldKey: childField.visibilityKey });
				});
			}
			return this.jobSubmitServiceV2.utils.checkVisibilityStatus({ fieldKey: primaryField.visibilityKey });
		});
		if (!fieldGroup.primaryFields.length) {
			visibilityStatus = true;
		}
		if (showWhenObject) {
			return (
				this.jobSubmitServiceV2.utils.checkIfFieldIsShown({
					showWhenObject,
					form,
					permissionHandlerKey,
				}) && visibilityStatus
			);
		}
		if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]() && visibilityStatus;
		}

		return visibilityStatus;
	}
	checkIfSectionShown({
		permissionHandlerKey,
		mainSection,
	}: {
		permissionHandlerKey?: string;
		mainSection?: JobSubmitPrimarySection;
	}): boolean {
		const visibility: boolean[] = [];
		mainSection?.primaryFieldsGroups.forEach(primaryFieldGroup => {
			visibility.push(
				!primaryFieldGroup.primaryFields.length
					? true
					: primaryFieldGroup.primaryFields.some(field => {
							if (field.children?.length) {
								return field.children.some(childField => {
									return this.jobSubmitServiceV2.utils.checkVisibilityStatus({
										fieldKey: childField.visibilityKey,
									});
								});
							}
							return this.jobSubmitServiceV2.utils.checkVisibilityStatus({
								fieldKey: field.visibilityKey,
							});
					  }),
			);
		});

		const isVisible = visibility.some(visible => {
			return visible;
		});
		if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]() && isVisible;
		}

		return isVisible;
	}

	ngOnDestroy(): void {
		this.jobSubmitServiceV2.jobSubmitForm = new FormGroup({});
		this.jobSubmitServiceV2.isFullDetails = false;
		this.jobSubmitServiceV2.schema = undefined;
		this.jobSubmitServiceV2.jobPost = undefined;
		this.jobSubmitSchema = undefined;
		this.jobSubmitServiceV2.selectedOrgStructure = '';
		this.jobSubmitServiceV2.inviewsJobs = [];
		this.jobSubmitServiceV2.inviewsLanguages = [];
	}

	actionChanged({ $event, schema }: { $event: any; schema: JobSubmitField }): void {
		if (schema.actionChangedKey && this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]) {
			this.jobSubmitServiceV2?.utils?.actionChanged?.[schema.actionChangedKey]({
				$event,
				form: this.jobSubmitForm,
			});
		}
	}

	handleUpdateJob() {
		this.activatedRoute.queryParams.subscribe(queryParams => {
			this.jobSubmitServiceV2.checkJobCreationSource({ queryStrings: queryParams });
			this.jobSubmitServiceV2.loadMainFormButtonInfo();
		});
		this.jobSubmitServiceV2
			.loadData({
				queryParams: this.activatedRoute.snapshot.queryParams,
				jobId: this.jobSubmitServiceV2.jobId,
			})
			.subscribe(() => {
				this.jobSubmitSchema = this.jobSubmitServiceV2.loadJobFormSchema();
				this.jobSubmitServiceV2.loadPermissionsAndValuesDependantOnJobPostResponse({
					queryParams: this.activatedRoute.snapshot.queryParams,
				});
				if (this.jobSubmitServiceV2?.websiteSettings?.inviews_settings?.enabled) {
					this.jobSubmitServiceV2.utils.actionHandler.checkForInviewsStage({
						stages: this.jobSubmitServiceV2.jobPost?.stages_clone,
					});
				}
				this.enableDisableForm();
			});
	}

	handleAddJob() {
		this.jobSubmitServiceV2.checkJobCreationSource({});
		this.jobSubmitSchema = this.jobSubmitServiceV2.loadJobFormSchema();
		this.jobSubmitServiceV2.loadMainFormButtonInfo();
	}

	enableDisableForm() {
		if (
			this.jobSubmitServiceV2.isFormFieldsDisabled &&
			this.jobSubmitServiceV2.suggestedJob === JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION
		) {
			this.jobSubmitForm?.disable();
		}
		if (this.jobSubmitServiceV2.checkIfCantEditBeforePublish()) {
			// If jobExpiryDate Exists(because its required to be filled) ,then full details is filled before.
			if (
				this.jobSubmitServiceV2?.isFullDetails &&
				this.jobSubmitServiceV2.jobPost &&
				this.jobSubmitServiceV2.jobPost?.extra_details.expiry_date
			) {
				this.jobSubmitForm?.disable();
				['start_date', 'expiry_date', 'joining_date', 'immediately'].forEach(key => {
					this.jobSubmitForm.get(key)?.enable();
				});
			} else {
				// Basic will be disabled if  full details is not filled
				['job_code', 'job_template', 'orgStructure', 'recruiters', 'number_of_vacancies', 'budgeted'].forEach(
					key => {
						this.jobSubmitForm.get(key)?.disable();
					},
				);
			}
		}
	}
}
