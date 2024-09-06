import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { FilterStatusOptions } from '@shared/models/user.model';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BenefitItem, JobBenefit } from '@shared/models/job-benefit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	SALARY_BENEFITS,
	SALARY_BENEFITS_TYPES,
	SALARY_BENEFITS_VALUES,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-salary-benefits-list',
	templateUrl: './salary-benefits-list.component.html',
	styleUrls: ['./salary-benefits-list.component.scss'],
})
export class SalaryBenefitsListComponent implements OnInit {
	filteredBenefits: any;
	constructor(
		private salaryBenefitsService: SalaryBenefitsService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	benefitsList!: JobBenefit;
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	formGroup: FormGroup = new FormGroup({});
	defaultCurrency = '';
	searchQuery = { status: FilterStatusOptions.ACTIVE, name: '' };
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS;
	currentLanguage = '';
	USER_TYPES = USER_TYPES;
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_BENEFITS_VALUES = SALARY_BENEFITS_VALUES;
	selectedTab = 'All';
	percentages: number[] = [];
	benefits: any[] = []; // بيانات الفوائد
	selectedBenefits: any[] = []; // Array to store selected benefits
	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = { status: queryParams?.filter, name: queryParams?.term || '' };

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getSalaryBenefits(this.searchQuery.status || FilterStatusOptions.ACTIVE, this.searchQuery.name);
		});
		this.initRoles();
		this.defaultCurrency = this.websiteSettingsService.getWebsiteSettings().default_currency;
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_DELETE);
		this.websiteSettings = this.websiteSettingService.getWebsiteSettings();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
	}

	selectTab(tab: string): void {
		this.selectedTab = tab;
		this.getFilteredBenefits();
	}

	isTabSelected(tab: string): boolean {
		return this.selectedTab === tab;
	}

	getSalaryBenefits(status: string = FilterStatusOptions.ACTIVE, term?: string): void {
		this.salaryBenefitsService
			.getSalaryBenefits(status, this.paginationService.pagination.page, term)
			.subscribe((data: any) => {
				this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
				this.benefitsList = data;
				console.log(this.benefitsList); // Inspect data structure here
				this.searchLoading = false;
			});
	}

	getFilteredBenefits(): BenefitItem[] {
		if (this.selectedTab === 'All') {
			return this.benefitsList?.docs || [];
		}
		return this.benefitsList?.docs.filter(benefit => benefit?.type === this.selectedTab);
	}
	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	showConfirmDeleteRestoreModal(benefit: any, index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			benefit.deleted
				? 'settings.offer_settings.are_you_sure_want_to_restore_this_benefit'
				: 'settings.offer_settings.are_you_sure_want_to_delete_this_benefit',
		);

		modal.componentInstance.header = this.translateService.instant(
			`settings.dropdown_values.${benefit.deleted ? 'restore' : 'delete'}`,
		);
		modal.result
			.then(result => {
				if (result) {
					this.salaryBenefitsService.deleteSalaryBenefits(benefit).subscribe(() => {
						this.benefitsList.docs.splice(index, 1);
						this.getSalaryBenefits(this.searchQuery.status || FilterStatusOptions.ACTIVE);
						this.toastService.show(
							this.translateService.instant(
								benefit.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
								{ value: this.translateService.instant('settings.offer_settings.benefits_deleted') },
							),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
					});
				}
			})
			.catch(() => {})
			.finally();
	}

	getBenefitNationalities(benefit: BenefitItem): string {
		return (
			benefit?.candidate_nationalities
				?.map((nationality: DropdownListItem) => {
					return nationality.translations?.[this.currentLanguage]?.job_post || nationality.job_post;
				})
				.join(', ') || 'others.all'
		);
	}

	searchReset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
	}

	selectBenefit(benefit: any) {
		if (this.selectedBenefits.includes(benefit)) {
			// If already selected, remove it
			this.selectedBenefits = this.selectedBenefits.filter(b => b !== benefit);
		} else {
			// Otherwise, add it
			this.selectedBenefits.push(benefit);
		}
	}
}
