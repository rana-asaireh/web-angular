import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { User } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CapitalizeFirstLetterPipe } from '@shared/pipes/capitalize-first-letter.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';

@Component({
	selector: 'hyr-multi-employer-company-item',
	templateUrl: './multi-employer-company-item.component.html',
	styleUrls: ['./multi-employer-company-item.component.scss'],
})
export class MultiEmployerCompanyItemComponent implements OnChanges {
	@Input() employerData!: User;
	@Input() currentUserLanguage = '';
	@Input() websiteSettings!: WebsiteSettings;
	@Output() updateEmployersList = new EventEmitter<any>();
	city = '';
	country = '';
	isLoading = false;
	profileImage: SafeUrl | undefined;
	careerFairFeatureEnabled = false;
	abilityToCreateTags = false;
	abilityToSearchJobSeekers = false;
	publishJobWithoutApproval = false;
	profileImageError = false;
	isMultiEmployerEnable: DynamicInput | undefined;
	formGroup: FormGroup = new FormGroup({});
	actionsInputsList: { inputSchema: DynamicInput }[] = [];
	actionsStatusKeys = {
		activity_status: {
			false: EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER,
			true: EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER,
		},
		publish_status: {
			false: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_PUBLISH,
			true: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_PUBLISH,
		},
		search_status: {
			false: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_SEARCH_JOB_SEEKERS,
			true: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_SEARCH_JOB_SEEKERS,
		},
		tag_status: {
			false: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_CREATE_TAGS,
			true: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_CREATE_TAGS,
		},
		career_fair_status: {
			false: EMPLOYER_ACTIONS.DISABLE_CAREER_FAIR_FEATURE,
			true: EMPLOYER_ACTIONS.ENABLE_CAREER_FAIR_FEATURE,
		},
	};
	capitalizeFirstLetterPipe = new CapitalizeFirstLetterPipe();

	constructor(
		private multiEmployerService: MultiEmployerService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnChanges(): void {
		this.initEmployerActionsAndData();
		this.getProfileImage();
	}

	initEmployerActionsAndData(): void {
		this.careerFairFeatureEnabled = this.currentUserService.hasPermission(
			ADMIN_ROLES.CAREER_FAIR_FEATURE_ENABLED,
			this.employerData,
		);
		this.abilityToCreateTags = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_CREATE_TAGS,
			this.employerData,
		);
		this.abilityToSearchJobSeekers = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_SEARCH_JOB_SEEKERS,
			this.employerData,
		);
		this.publishJobWithoutApproval = this.currentUserService.hasPermission(
			ADMIN_ROLES.PUBLISH_JOBS_WITHOUT_APPROVAL,
			this.employerData,
		);
		const employerDataInfo = this.employerData?.employer_info;
		const employerCompanyInfo = employerDataInfo?.employer_company;
		this.actionsInputsList = [
			{
				inputSchema: this.generatePermissionInputSchema({
					key: 'activity_status',
					value: !!employerDataInfo?.activated,
				}),
			},
			...(employerDataInfo?.activated
				? [
						{
							inputSchema: this.generatePermissionInputSchema({
								key: 'publish_status',
								value: this.publishJobWithoutApproval,
							}),
						},
						{
							inputSchema: this.generatePermissionInputSchema({
								key: 'search_status',
								value: this.abilityToSearchJobSeekers,
							}),
						},
						{
							inputSchema: this.generatePermissionInputSchema({
								key: 'tag_status',
								value: this.abilityToCreateTags,
							}),
						},
						...(this.websiteSettings?.career_fair_enabled
							? [
									{
										inputSchema: this.generatePermissionInputSchema({
											key: 'career_fair_status',
											value: this.careerFairFeatureEnabled,
										}),
									},
							  ]
							: []),
				  ]
				: []),
		];
		this.city =
			employerCompanyInfo?.city?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.city?.job_post;
		this.country =
			employerCompanyInfo?.country?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.country?.job_post;
	}

	generatePermissionInputSchema({ key, value }: { key: string; value: boolean }): DynamicInput {
		return {
			key,
			label: `multi_employer.${key}`,
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
				isDisabled: true,
				asButton: true,
			},
			value,
		};
	}

	getProfileImage(): void {
		if (this.employerData?.employer_info?.employer_company?.profile_picture) {
			this.filesService
				.getFile(this.employerData?.employer_info?.employer_company?.profile_picture)
				.subscribe(res => {
					const objectURL = URL.createObjectURL(res);
					this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
				});
		}
	}

	openActionsModal({ statusKey }: { statusKey: string }): void {
		const value = this.formGroup.getRawValue()?.[statusKey];
		const actionKey = this.actionsStatusKeys?.[statusKey]?.[`${!value}`];
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'multi_employer.edit_employer_permissions',
		);
		modalReference.componentInstance.body = this.capitalizeFirstLetterPipe.transform(
			this.translateService.instant('multi_employer.edit_employer_permission_confirmation', {
				actionName: this.translateService.instant(`multi_employer.${actionKey}`),
			}),
		);
		modalReference.componentInstance.confirmationType = 'submit';

		modalReference.result.then(
			() => {
				this.takeActionClicked({ actionKey });
			},
			() => {},
		);
	}

	takeActionClicked({ actionKey }: { actionKey: string }): void {
		this.isLoading = true;
		this.multiEmployerService.employerAction({ employerId: this.employerData._id, action: actionKey }).subscribe(
			() => {
				this.updateEmployersList.emit();
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
