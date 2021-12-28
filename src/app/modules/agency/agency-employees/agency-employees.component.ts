import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AgencyEmployee, AgencyEmployeeFilter, PaginatedEmployeesResponse } from '@shared/models/agency.model';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyEmployeeService } from '../services/agency-employee.service';
import { EmployeeFormModalComponent } from './employee-form-modal/employee-form-modal.component';

@Component({
	selector: 'hyr-agency-employees',
	templateUrl: './agency-employees.component.html',
	styleUrls: ['./agency-employees.component.scss'],
})
export class AgencyEmployeesComponent implements OnInit {
	@Input() agencyId = '';
	employees: PaginatedEmployeesResponse = { docs: [], limit: 10 };
	pagination: Pagination = getPaginationInitials();
	searchQuery: AgencyEmployeeFilter = {
		query: '',
		status: FilterStatusOptions.ACTIVE,
	};
	form: FormGroup = new FormGroup({});
	searchLoading = false;

	constructor(
		private agencyEmployeeService: AgencyEmployeeService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.loadEmployees();
	}

	loadEmployees(): void {
		this.searchLoading = true;
		this.searchQuery.parent = this.agencyId;
		this.searchQuery.page = this.pagination.page;
		this.agencyEmployeeService.getList(this.searchQuery).subscribe((data: PaginatedEmployeesResponse) => {
			this.employees = data;
			this.setPagination(data.page, data.docs.length, data.limit);
			this.searchLoading = false;
		});
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.pagination.page = 1;
		this.loadEmployees();
	}

	changePage(page: number): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadEmployees();
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	showEmployeeModal(employee: AgencyEmployee | any = null): void {
		const ref = this.modalService.open(EmployeeFormModalComponent);
		ref.componentInstance.agencyId = this.agencyId;
		ref.componentInstance.employee = employee;
		ref.result
			.then((result: boolean) => {
				if (result) {
					this.loadEmployees();
				}
			})
			.catch(() => {});
	}

	deleteAgencyEmployee(employee: AgencyEmployee): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			employee.deleted
				? 'agency.employees.are_you_sure_want_to_restore_this_employee'
				: 'agency.employees.are_you_sure_want_to_delete_this_employee',
		);

		modal.result
			.then(result => {
				if (result) {
					this.agencyEmployeeService.delete(employee).subscribe(() => {
						this.toastService.show(
							this.translateService.instant(
								employee.deleted
									? 'agency.employees.employee_restored_successfully'
									: 'agency.employees.employee_deleted_successfully',
							),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadEmployees();
					});
				}
			})
			.catch(() => {});
	}
}
