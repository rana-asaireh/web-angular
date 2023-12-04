import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../job-post-list.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Location } from '@angular/common';
import { MetaService } from '@shared/services/meta.service';
import { Title } from '@angular/platform-browser';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { META_TAGS_NAMES } from '@shared/constants/website-settings';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-job-post-details-page',
	templateUrl: './job-post-details-page.component.html',
	styleUrls: ['./job-post-details-page.component.scss'],
})
export class JobPostDetailsPageComponent implements OnInit, OnDestroy {
	jobPost!: JobPost;
	websiteSettings!: WebsiteSettings;
	id = '';
	units: { unitName: string; levelName: string }[] = [];
	showDeleteButton = true;
	canUpdate = false;
	canDelete = false;
	USER_TYPES = USER_TYPES;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private location: Location,
		private metaService: MetaService,
		private titleService: Title,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('jobPostId') as string;
			this.loadJobPost();
		});
		this.initRoles();
		this.loadWebsiteSettings();
	}

	initRoles(): void {
		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe((data: any) => {
			this.jobPost = data as JobPost;
			if (this.jobPost.status_history[this.jobPost.status_history.length - 1].status.name.includes('Published')) {
				this.showDeleteButton = false;
			}
			for (const unit of data.basic_details.org_structure_units) {
				this.units.push({
					unitName:
						unit.translations?.[this.currentUserService?.getCurrentLanguage()?.toUpperCase()].name ||
						unit.name,
					levelName: unit.level.name,
				});
			}

			this.metaService.updateMeta([
				{ name: META_TAGS_NAMES.TITLE, content: data.basic_details.title },
				{
					name: META_TAGS_NAMES.DESCRIPTION,
					content: data.extra_details.job_description.replace(/<\/?[^>]+(>|$)/g, ''),
				},
				{ name: META_TAGS_NAMES.TYPE, content: 'article' },
			]);
			this.titleService.setTitle(data.basic_details.title);
		});
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.websiteSettings = data;
		});
	}

	openJobPostSubmit(): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', this.id]);
	}

	makeModalFullWidth(): void {
		// i have to do so, there is no way to change modal size after creating it
		const modalWindowElement = document.querySelector('.jop-post-modal')?.querySelector("[role='document']");
		modalWindowElement?.classList.add('modal-w-full');
	}

	clearRouteParameters(params: string): void {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { [params]: undefined },
			queryParamsHandling: 'merge',
		});
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'man_power_plan.delete_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'man_power_plan.delete_job_post_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.jobPostListService.deleteJobPost(jobPostId).subscribe(() => {
					this.toastService.show(this.translateService.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				});
				this.router.navigate([`admin/man-power-plan`]);
			},
			() => {},
		);
	}

	goBack(): void {
		this.location.back();
	}

	ngOnDestroy(): void {
		this.titleService.setTitle(this.websiteSettings.main_site_title || this.websiteSettings.company_name);
	}
}
