import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { AgencyEmployee, AgencyEmployeeFilter, PaginatedEmployeesResponse } from '@shared/models/agency.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyEmployeeService } from '../services/agency-employee.service';
import { EmployeeFormModalComponent } from './employee-form-modal/employee-form-modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginateService } from '@shared/components/pagination/paginate.service';

@Component({
	selector: 'hyr-agency-employees',
	templateUrl: './agency-employees.component.html',
	styleUrls: ['./agency-employees.component.scss'],
})
export class AgencyEmployeesComponent implements OnInit {
	agencyId = '';
	employees: Partial<PaginatedEmployeesResponse> = { docs: [], limit: 10 };
	searchQuery: AgencyEmployeeFilter = {
		query: '',
		status: FilterStatusOptions.ACTIVE,
	};
	form: FormGroup = new FormGroup({});

	constructor(
		private agencyEmployeeService: AgencyEmployeeService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.searchQuery = { status: queryParams?.filter, query: queryParams?.query || '' };
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.loadEmployees();
		});
	}

	loadEmployees(): void {
		this.searchQuery.parent = this.agencyId;
		this.searchQuery.page = this.paginateService.pagination.page;
		this.agencyEmployeeService.getList(this.searchQuery).subscribe((data: PaginatedEmployeesResponse) => {
			this.employees = data;
			this.paginateService.setPagination(data.page, data.docs.length, data.limit);
		});
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
	}

	changePage(page: number): void {
		this.paginateService.changePage(page);
		this.paginateService.updateURL();
	}

	showEmployeeModal(employee: AgencyEmployee | any = null): void {
		const ref = this.modalService.open(EmployeeFormModalComponent, {
			size: 'lg',
		});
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
