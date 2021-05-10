import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { FilterStatusOptions } from '@shared/models/user.model';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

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
	) {}

	// TODO:: add type
	benefitsList = [];
	pagination: Pagination = getPaginationInitials();
	searchLoading = false;
	// TODO:: make false is default
	canCreate = true;
	canEdit = true;
	canDelete = true;
	searchQuery = {
		query: '',
		status: FilterStatusOptions.ACTIVE,
	};
	loaded = false;
	noResultsFound = false;
	formGroup: FormGroup = new FormGroup({});

	ngOnInit(): void {
		this.getSalaryBenefits();
	}

	getSalaryBenefits(): void {
		this.salaryBenefitsService.getSalaryBenefits().subscribe((data: any) => {
			console.log(data);
			this.benefitsList = data.docs;
		});
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.searchLoading = true;
		// this.usersService
		//     .getUsersList({ name: $event.query, email: $event.query, status: $event.filter })
		//     .subscribe((res: UsersList) => {
		//         this.setPagination(1, res.totalDocs, res.limit);
		//         this.usersList = res;
		//         this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
		//         this.searchLoading = false;
		//     });
	}

	showConfirmDeleteModal(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_benefit',
		);

		modal.result
			.then(result => {
				if (result) {
					this.benefitsList.splice(index, 1);
				}
			})
			.catch(() => {})
			.finally();
	}
}
