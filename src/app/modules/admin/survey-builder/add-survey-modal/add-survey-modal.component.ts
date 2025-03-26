import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Survey, Surveys } from '@shared/models/survey.model';
import { Observable } from 'rxjs';
import { SurveyService } from 'src/app/modules/admin/survey-builder/service/survey.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Applicant } from '@shared/models/applicant';
import { Stage, ActionCategory, CheckListItem } from '@shared/models/stages.model';
import { SURVEY_USER_ROLES_OPTIONS } from '@shared/constants/roles';

import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { IN_CHARGE } from '@shared/constants/users';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-add-survey-modal',
	templateUrl: './add-survey-modal.component.html',
	styleUrls: ['./add-survey-modal.component.scss'],
})
export class AddSurveyModalComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.add_surveys',
		submitLabel: 'others.submit',
		closeLabel: 'others.cancel',
		scrollable: false,
	};
	formArrays: FormArray = new FormArray([]);
	surveyInputs: DynamicInput[] = [];
	userRolesInputs: DynamicInput[] = [];
	surveyOptions: Option[] = [];
	userRolesOptions: Option[] = [];
	surveysList!: Surveys;
	surveyDropdown!: Dropdown<{}>;
	formReady = false;
	isApplicationSharedWithAgency = false;
	isApplicationHasOnboardingOfficer = false;
	userRolesInput: DynamicInput = {
		key: 'userRoles',
		label: 'talent_acquisition.user_roles',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: true,
		},
	};
	surveyInput: DynamicInput = {
		key: 'survey',
		label: 'talent_acquisition.survey_name',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: true,
		},
	};
	isLoading = false;

	constructor(
		private translateService: TranslateService,
		private toastService: ToastService,
		public modalService: NgbModal,
		private surveyService: SurveyService,
	) {}

	ngOnInit(): void {
		this.checkIfApplicationHasOnboardingOfficer();
		this.checkIfApplicationSharedWithAgency();
		this.surveySetup();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.application?.currentValue) {
			this.checkIfApplicationHasOnboardingOfficer();
			this.checkIfApplicationSharedWithAgency();
			this.surveySetup();
		}
	}

	checkIfApplicationSharedWithAgency(): void {
		this.isApplicationSharedWithAgency = !!this.application?.shared_with?.agency;
	}

	checkIfApplicationHasOnboardingOfficer(): void {
		this.application.job_post?.stages_clone.forEach((stage: Stage) => {
			stage?.categories?.forEach((category: ActionCategory) => {
				category?.check_list?.forEach((checklist: CheckListItem) => {
					if (
						checklist?.incharge?.some(inChargeUserType => inChargeUserType === IN_CHARGE.OFFICER) ||
						checklist?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.OFFICER)
					) {
						this.isApplicationHasOnboardingOfficer = true;
						return;
					}
				});
			});
		});
	}

	surveySetup(): void {
		this.loadSurveys().subscribe(surveysList => {
			this.surveysList = surveysList;
			this.surveyOptions = this.surveysList.docs?.map((form: Survey) => {
				return {
					_id: form._id,
					option: form.name,
				};
			});
			this.prepareUserRolesOptions();
		});
	}

	prepareUserRolesOptions(): void {
		this.userRolesOptions = [
			{
				_id: SURVEY_USER_ROLES_OPTIONS.HIRING_MANAGER,
				option: `settings.roles.${SURVEY_USER_ROLES_OPTIONS.HIRING_MANAGER}`,
			},
			{
				_id: SURVEY_USER_ROLES_OPTIONS.CANDIDATE,
				option: `settings.roles.${SURVEY_USER_ROLES_OPTIONS.CANDIDATE}`,
			},
		];
		// if the job application has recruiter then add recruiter as option to user roles dropdown list
		if (this.application.job_post.basic_details.recruiters.length) {
			this.userRolesOptions.push({
				_id: SURVEY_USER_ROLES_OPTIONS.RECRUITER,
				option: `settings.roles.${SURVEY_USER_ROLES_OPTIONS.RECRUITER}`,
			});
		}
		// if the job application has onboarding officer then add officer as option to user roles dropdown list
		if (this.isApplicationHasOnboardingOfficer) {
			this.userRolesOptions.push({
				_id: SURVEY_USER_ROLES_OPTIONS.OFFICER,
				option: `settings.roles.${SURVEY_USER_ROLES_OPTIONS.OFFICER}_v2`,
			});
		}
		// if the job application shared with agency then add agency as option to user roles dropdown list
		if (this.isApplicationSharedWithAgency) {
			this.userRolesOptions.push({
				_id: SURVEY_USER_ROLES_OPTIONS.AGENCY,
				option: `settings.roles.${SURVEY_USER_ROLES_OPTIONS.AGENCY}`,
			});
		}
		this.userRolesInput.options = this.userRolesOptions;
		this.surveyInput.options = this.surveyOptions;
		this.formReady = true;
		this.addSurvey();
	}

	loadSurveys(params = {}): Observable<Surveys> {
		return this.surveyService.getAll(params);
	}

	removeSurvey(index: number): void {
		this.formArrays.controls.splice(index, 1);
		this.surveyInputs.splice(index, 1);
	}

	addSurvey(): void {
		if (this.surveyInputs.length === this.userRolesOptions.length) {
			this.toastService.show(this.translateService.instant('talent_acquisition.cant_add_more'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		const surveyInputCopy = { ...this.surveyInput };
		const userRolesCopy = { ...this.userRolesInput };
		this.surveyInputs.push(surveyInputCopy);
		this.userRolesInputs.push(userRolesCopy);

		this.formArrays.push(
			new FormGroup({
				userRole: new FormControl(this.surveyInput),
				surveyName: new FormControl(this.userRolesInput),
			}),
		);
	}

	getFormGroupByIndex(index: number): FormGroup {
		return this.formArrays.controls[index] as FormGroup;
	}

	searchSurveys(event: any): void {
		this.loadSurveys({ name: event?.data?.term }).subscribe((surveysList: Surveys) => {
			this.surveysList = surveysList;
			const options: { key: string; id: number; value: string }[] = this.surveysList.docs.map(
				(evaluationFrom: any, index: number) => {
					return {
						id: index,
						key: evaluationFrom._id,
						value: evaluationFrom.name,
					};
				},
			);
			event.input.options = options;
		});
	}
	onSubmit(): void {
		this.formArrays.markAllAsTouched();
		const surveyData = { application_id: this.application._id, data: {} };
		this.formArrays.value.forEach((formData: any) => {
			surveyData.data[formData.userRoles] = formData.survey;
		});
		if (!this.formArrays.value.length) {
			this.toastService.show(this.translateService.instant('settings.survey.submit_survey_error'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		if (this.formArrays.valid) {
			this.isLoading = true;
			this.surveyService.sendSurvey(surveyData).subscribe(
				data => {
					this.toastService.show(this.translateService.instant('settings.survey.surveys_sent_successfully'), {
						classname: 'bg-success text-light',
					});
					this.modalService.dismissAll(data);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}
}
