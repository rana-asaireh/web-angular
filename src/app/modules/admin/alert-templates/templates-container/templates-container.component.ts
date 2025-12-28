import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { AlertTemplatesService } from '../service/alert-templates.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AlertTemplate, AlertTemplateGroup } from '@shared/models/templates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { SmsTemplatesService } from '../../sms-templates/sms-templates.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CUSTOM_EMAIL_KEY, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ALERT_TYPE } from '@shared/constants/alert';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { apiPaths } from '@shared/api-paths';
import { LogoTheme, WebsiteSettings } from '@shared/models/web-site-settings.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { StageAction } from '@shared/models/stages.model';
import { StagesBuilderService } from '../../stages-builder/stages-builder.service';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { EditorFormComponent } from './editor-form/editor-form.component';
import { SmsEditorFormComponent } from './sms-editor-form/sms-editor-form.component';

@Component({
	selector: 'hyr-templates-container',
	templateUrl: './templates-container.component.html',
	styleUrls: ['./templates-container.component.scss'],
})
export class TemplatesContainerComponent implements OnInit, OnDestroy {
	@ViewChild(EditorFormComponent) itemTemplateRef!: EditorFormComponent;
	@ViewChild(SmsEditorFormComponent) smsTemplateRef!: SmsEditorFormComponent;
	mode = 'edit';
	formGroup: FormGroup = new FormGroup({});
	alertTemplatesList: AlertTemplateGroup = {};
	layout?: AlertTemplate;
	isLoading = false;
	selectedAlertTemplate?: AlertTemplate;
	selectedAlertTemplateForPreview?: AlertTemplate;
	smsEnabled = false;
	canResetAllEmailsTemplate = false;
	ALERT_TYPE = ALERT_TYPE;
	websiteSettings!: WebsiteSettings;
	dictionaryLanguages: DictionaryLanguage[] = [];
	selectedLanguage = '';
	logo!: LogoTheme;
	company_name = '';
	isCustomTemplates = false;
	currentSystemLanguage = '';
	primaryColor = '';
	isCustomEmailsShown = false;
	name: DynamicInput = {
		key: 'name',
		label: 'settings.email_templates.email_template_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	associatedAction: DynamicInput = {
		key: 'action',
		label: 'settings.email_templates.email_template_action',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
		options: [],
	};
	checklistVariables: string[] = [];

	constructor(
		private alertTemplatesService: AlertTemplatesService,
		private smsTemplatesService: SmsTemplatesService,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private stageBuilderService: StagesBuilderService,
		private mainNavService: MainNavMenuService,
	) {}

	ngOnInit(): void {
		this.currentSystemLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.mainNavService.hideSlider = true;
		this.getAlertTemplatesList();
		this.getWebsiteSettings();
		this.initRoles();
		this.getDictionaryLanguages();
		this.getChecklistVariables();
	}

	getStageActions(): void {
		this.stageBuilderService.loadActions().subscribe((actions: StageAction[]) => {
			this.associatedAction.options = actions
				.filter((action: StageAction) => action.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD)
				.map((action: StageAction) => {
					return {
						_id: action._id,
						option: action.translations?.[this.currentSystemLanguage]?.name,
					};
				});
		});
	}

	initRoles(): void {
		this.canResetAllEmailsTemplate = this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_RESET);
	}

	getChecklistVariables(): void {
		this.stageBuilderService.getChecklistVariables().subscribe((variables: string[]) => {
			this.checklistVariables = variables;
		});
	}

	getDictionaryLanguages(): void {
		this.dictionaryLanguagesService
			.getDictionaryLanguagesList(apiPaths?.dictionaryLanguages?.dictionaryLanguagesList, { limit: 1000 })
			.subscribe(languages => {
				this.dictionaryLanguages = languages.docs;
				this.selectedLanguage = languages.docs[0]?.abbreviation?.toUpperCase();
			});
	}

	getAlertTemplatesList(payload: { pre_defined: boolean } = { pre_defined: true }, isSwitch = false): void {
		this.isCustomTemplates = !payload?.pre_defined;
		if (payload.pre_defined) {
			this.formGroup.get('action')?.clearValidators();
			this.formGroup.get('action')?.clearValidators();
		} else {
			this.formGroup.get('name')?.setValidators(Validators.required);
			this.formGroup.get('action')?.setValidators(Validators.required);
		}
		if (isSwitch) {
			this.selectedAlertTemplate = undefined;
			this.selectedAlertTemplateForPreview = undefined;
		}
		this.formGroup.get(['name', 'action'])?.updateValueAndValidity();
		this.isLoading = true;
		this.alertTemplatesService.getAll(payload || { pre_defined: true }).subscribe(
			(data: AlertTemplateGroup) => {
				this.alertTemplatesList = data;
				if (this.selectedAlertTemplate) {
					this.selectedAlertTemplate = this.alertTemplatesList[
						this.selectedAlertTemplate.category as string
					]?.find(
						(email: AlertTemplate) => email.name === this.selectedAlertTemplate?.name && !email.deleted,
					);
				}
				this.layout = this.alertTemplatesList?.general?.find(({ name }) => name === 'layout');
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.smsEnabled = this.websiteSettings.sms_settings?.enabled;
		this.primaryColor = this.websiteSettings.primary_color;
		this.logo = this.websiteSettings.logo;
		this.company_name = this.websiteSettings.company_name;
		this.isCustomEmailsShown = this.websiteSettings?.custom_email_enabled;
		if (this.isCustomEmailsShown) {
			this.getStageActions();
		}
	}

	getAlertTemplateDetails(id: string): void {
		this.alertTemplatesService.getItem(id).subscribe((data: AlertTemplate) => {
			this.selectedAlertTemplate = data;
		});
	}

	preview(emailTemplateToPreview: AlertTemplate): void {
		this.selectedAlertTemplateForPreview = emailTemplateToPreview;
		this.mode = 'preview';
	}

	exitPreview(): void {
		this.mode = 'edit';
	}

	showAlertTemplate(alertTemplate: AlertTemplate): void {
		this.selectedAlertTemplate = alertTemplate;
		this.formGroup.get('name')?.patchValue(alertTemplate?.name || undefined);

		this.formGroup.get('action')?.patchValue(alertTemplate?.action || undefined);
	}

	submitAlertTemplate(alertTemplateData: AlertTemplate, alertType = ALERT_TYPE.EMAIL): void {
		if (!this.selectedAlertTemplate) {
			return;
		}
		const formValue = this.formGroup.value;
		this.isLoading = true;
		let request: AlertTemplate | null = null;
		let type = '';
		if (alertType === ALERT_TYPE.EMAIL) {
			request = { ...alertTemplateData };
		} else {
			request = {
				...this.selectedAlertTemplate,
				notification_enabled: alertTemplateData.notification_enabled,
				notification_title: alertTemplateData.notification_title,
				notification_content: alertTemplateData.notification_content,
				notification_translations: alertTemplateData.notification_translations,
				delay: alertTemplateData.delay,
			};
		}
		if (!request._id) {
			type = 'createEmailTemplate';
			request.name = formValue.name;
			request.action = formValue.action;
			request.category = CUSTOM_EMAIL_KEY;
		} else {
			type = alertType === ALERT_TYPE.EMAIL ? 'updateEmailTemplate' : 'updateNotificationTemplate';
			if (!alertTemplateData.pre_defined) {
				request.name = formValue.name;
				request.action = formValue.action;
			}
		}
		this.alertTemplatesService[type](request).subscribe(
			(alertTemplate: AlertTemplate) => {
				this.toastService.show(
					this.translateService.instant(
						!request?._id
							? 'settings.email_templates.email_template_created_successfully'
							: alertType === ALERT_TYPE.EMAIL
							? 'settings.email_templates.email_template_updated_successfully'
							: 'settings.notification_templates.notification_template_updated_successfully',
					),
					{ classname: 'bg-success text-light' },
				);
				this.isLoading = false;
				this.getAlertTemplatesList({ pre_defined: !this.isCustomTemplates });
				this.getAlertTemplateDetails(alertTemplate._id);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	resetAllTemplates(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.email_templates.reset_all_emails_confirmation_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.email_templates.reset_all_emails_confirmation_body',
		);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result
			.then(() => {
				this.alertTemplatesService.resetAllEmailTemplates().subscribe(() => {
					this.toastService.show('settings.email_templates.emails_reset_success', {
						classname: 'bg-success text-light',
					});
					if (!this.isCustomTemplates) {
						this.getAlertTemplatesList({ pre_defined: !this.isCustomTemplates });
					}
				});
			})
			.catch(() => {});
	}

	submitSmsTemplate(smsTemplateData: AlertTemplate): void {
		this.isLoading = true;
		if (smsTemplateData._id) {
			this.updateSmsTemplate(smsTemplateData);
		} else {
			this.createSmsTemplate(smsTemplateData);
		}
	}

	updateSmsTemplate(template: AlertTemplate): void {
		this.smsTemplatesService.update(template).subscribe({
			next: () => {
				this.toastService.showToastMessage({
					message: this.translateService.instant('settings.sms_templates.sms_template_updated_successfully'),
				});
				this.isLoading = false;
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}

	createSmsTemplate(smsTemplateData: AlertTemplate): void {
		const { name, action, subject, sms_content } = this.formGroup.value;
		const request: AlertTemplate = {
			...smsTemplateData,
			name,
			action,
			category: CUSTOM_EMAIL_KEY,
			subject,
			content: sms_content,
		};

		this.alertTemplatesService.createEmailTemplate(request).subscribe({
			next: (newTemplate: AlertTemplate) => {
				this.toastService.showToastMessage({
					message: this.translateService.instant(
						'settings.email_templates.email_template_created_successfully',
					),
				});
				this.isLoading = false;
				this.getAlertTemplatesList({ pre_defined: false });
				this.getAlertTemplateDetails(newTemplate._id);
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}

	deleteAlertTemplate(emailTemplate: AlertTemplate): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		if (!!emailTemplate.deleted) {
			modalReference.componentInstance.header = this.translateService.instant(
				'settings.email_templates.restore_email_header',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.email_templates.restore_email_body',
			);
		} else {
			modalReference.componentInstance.header = this.translateService.instant(
				'settings.email_templates.delete_email_header',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.email_templates.delete_email_body',
			);
		}
		modalReference.result.then(() => {
			this.alertTemplatesService
				.deleteCustomEmail({ id: emailTemplate._id, _restore: !!emailTemplate.deleted })
				.subscribe(() => {
					this.toastService.show(
						this.translateService.instant(
							!!emailTemplate.deleted
								? 'settings.email_templates.email_restore_sucess'
								: 'settings.email_templates.email_deleted_sucess',
						),
						{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
					);
					this.getAlertTemplatesList({ pre_defined: !this.isCustomTemplates });
				});
		});
	}

	saveDataBeforeChangeTemplate() {
		if (this.itemTemplateRef) {
			this.itemTemplateRef.saveFormDataToTemplateData();
		} else if (this.smsTemplateRef) {
			this.smsTemplateRef.saveSmsFormDataToTemplateData();
		}
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}
