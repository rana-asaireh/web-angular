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
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginateService } from '@shared/components/pagination/paginate.service';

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
		public paginateService: PaginateService,
	) {}

	benefitsList!: JobBenefit;
	pagination: Pagination = getPaginationInitials();
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	formGroup: FormGroup = new FormGroup({});
	defaultCurrency = '';
	searchQuery = { status: FilterStatusOptions.ACTIVE, name: '' };

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = { status: queryParams?.filter, name: queryParams?.query || '' };
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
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
			this.paginateService.setPagination(data.page, data.totalDocs, data.limit);
			this.benefitsList = data;
			this.searchLoading = false;
		});
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchLoading = true;
		this.searchQuery.name = $event.query;
		this.searchQuery.status = $event.filter;
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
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
