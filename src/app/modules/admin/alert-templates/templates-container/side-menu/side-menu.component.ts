import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CUSTOM_EMAIL_KEY } from '@shared/constants/general';
import { AlertTemplate, AlertTemplateGroup } from '@shared/models/templates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent implements OnInit {
	@Input() alertTemplateList: AlertTemplateGroup = {};
	@Input() alertTemplateDetails?: AlertTemplate;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isCustomTemplates = false;
	@Output() showEmailClicked = new EventEmitter<any>();
	@Output() deleteEmailClicked = new EventEmitter<AlertTemplate>();
	CUSTOM_EMAIL_KEY = CUSTOM_EMAIL_KEY;
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.getCurrentLang();
	}

	showEmailTemplate(emailTemplateData: AlertTemplate): void {
		this.showEmailClicked.emit(emailTemplateData);
	}

	getCurrentLang() {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	createTemplate(): void {
		this.showEmailClicked.emit({
			content: '',
			name: '',
			subject: '',
			dateTime: '',
			email_variables: [
				'user_name',
				'company_name',
				'position_title',
				'job_title',
				'stage_name',
				'job_title_ar',
				'my_jobs',
				'arabic_my_jobs',
				'job_code',
				'job_reference_id',
				'jobseeker_myjobs_page_link',
				'candidate_name',
				'candidate_refrence_id',
				'hospital_name',
				'hospital_location',
				'coordinator_name',
				'coordinator_phone_number',
				'recruiter_name',
				'application_link',
				'check_list_link',
				'item_list',
				'organization_name',
				'candidate_joining_date',
				'applicant_name_ar',
				'short_candidate_joining_time',
				'organization_unit',
				'department_name',
				'job_grade',
				'candidate_nationality',
				'candidate_mobile',
				'candidate_personal_email',
				'line_manager_name',
				'org_structure_units_rtl',
				'org_structure_units_ltr',
			],
			email_enabled: true,
			notification_enabled: false,
			pre_defined: false,
			enable_send_email: false,
		});
	}
}
