import { TranslateService } from '@ngx-translate/core';
import { JobTemplateService } from './../services/job-template.service';
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-job-templates-submit',
	templateUrl: './job-templates-submit.component.html',
	styleUrls: ['./job-templates-submit.component.scss'],
})
export class JobTemplatesSubmitComponent implements OnInit, AfterViewInit {
	id = '';
	loaded = false;
	data: any;
	websiteSettings: WebsiteSettings | undefined;

	constructor(
		private templateService: JobTemplateService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
		private location: Location,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngAfterViewInit(): void {
		this.loadTemplateData();
	}

	ngOnInit(): void {
		this.id = this.route.snapshot.params.id;
		if (!this.id) {
			this.getWebsiteSettings();
		}
	}

	loadTemplateData(): void {
		if (this.id) {
			this.templateService.getTemplate(this.id).subscribe((data: any) => {
				this.loaded = true;
				this.data = data;
			});
		}
	}

	formSubmitted(event: any): void {
		event = {
			...event,
			salary_scale_units: Object.values(event.salary_scale_units || {}).filter(Boolean),
			org_structure_units: Object.values(event.org_structure_units || {}).filter(Boolean),
		};
		if (!event.years_of_experience_from) {
			// if event.years_of_experience_from is empty set it to null so that BE can detect it as null
			event.years_of_experience_from = null;
		}
		if (!event.years_of_experience_to) {
			// if event.years_of_experience_to is empty set it to null so that BE can detect it as null
			event.years_of_experience_to = null;
		}
		if (this.id) {
			this.templateService.update(this.id, event).subscribe(() => {
				this.toastService.show(this.translateService.instant('settings.job_templates.updated_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				setTimeout(() => {
					this.router.navigate(['/admin/job-templates']);
				}, REDIRECT_AFTER_TIME);
			});
		} else {
			this.templateService.create(event).subscribe(() => {
				this.toastService.show(this.translateService.instant('settings.job_templates.created_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				setTimeout(() => {
					this.router.navigate(['/admin/job-templates']);
				}, REDIRECT_AFTER_TIME);
			});
		}
	}

	goBack(): void {
		this.location.back();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
