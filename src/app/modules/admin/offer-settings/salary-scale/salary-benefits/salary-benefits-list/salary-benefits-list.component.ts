import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobBenefit } from '@shared/models/job-benefit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-salary-benefits-list',
	templateUrl: './salary-benefits-list.component.html',
	styleUrls: ['./salary-benefits-list.component.scss'],
})
export class SalaryBenefitsListComponent implements OnInit {
	constructor(
		private salaryBenefitsService: SalaryBenefitsService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		private router: Router,
		private filtersV2Service: FiltersV2Service,
	) {}

	benefitsList!: JobBenefit;
	pagination: Pagination = getPaginationInitials();
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	formGroup: FormGroup = new FormGroup({});
	defaultCurrency = '';

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.getSalaryBenefits();
		});
		this.initRoles();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_DELETE);
	}

	getSalaryBenefits(status: string = FilterStatusOptions.ACTIVE): void {
		this.salaryBenefitsService.getSalaryBenefits(status, this.pagination.page).subscribe((data: any) => {
			this.setPagination(data.page, data.totalDocs, data.limit);
			this.benefitsList = data;
			this.searchLoading = false;
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.location.go(this.router.url);
		this.searchLoading = true;
		this.getSalaryBenefits($event.filter);
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getSalaryBenefits();
	}

	showConfirmDeleteRestoreModal(benefit: any, index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			benefit.deleted
				? 'settings.offer_settings.are_you_sure_want_to_restore_this_benefit'
				: 'settings.offer_settings.are_you_sure_want_to_delete_this_benefit',
		);

		modal.result
			.then(result => {
				if (result) {
					this.salaryBenefitsService.deleteSalaryBenefits(benefit).subscribe(() => {
						this.benefitsList.docs.splice(index, 1);
						this.getSalaryBenefits(
							benefit.deleted ? FilterStatusOptions.DELETED : FilterStatusOptions.ACTIVE,
						);
						this.toastService.show(
							this.translateService.instant(
								benefit.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
								{ value: 'Benefit' },
							),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
					});
				}
			})
			.catch(() => {})
			.finally();
	}
	getBenefitNationalities(benefit: any): string {
		return (
			benefit?.candidate_nationalities
				?.map((nationality: any) => {
					return nationality.job_post;
				})
				.join(', ') || 'All'
		);
	}
}
