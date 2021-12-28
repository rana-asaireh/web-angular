import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { AgencyEmployee, AgencyEmployeeFilter, PaginatedEmployeesResponse } from '@shared/models/agency.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class AgencyEmployeeService {
	constructor(private http: HttpClient) {}

	getList(filter: AgencyEmployeeFilter): Observable<PaginatedEmployeesResponse> {
		const params: any = {
			page: filter.page || 1,
			query: filter.query || '',
			parent: filter.parent,
			status: filter.status || FilterStatusOptions.ACTIVE,
		};
		return this.http.get(apiPaths.agency.employees.getAll, { params }) as Observable<PaginatedEmployeesResponse>;
	}

	create(employee: AgencyEmployee): Observable<AgencyEmployee> {
		return this.http.post(apiPaths.agency.employees.create, employee) as Observable<AgencyEmployee>;
	}

	update(id: string, employee: AgencyEmployee): Observable<AgencyEmployee> {
		return this.http.put(
			apiPaths.agency.employees.update.replace('{id}', id),
			employee,
		) as Observable<AgencyEmployee>;
	}

	delete(employee: AgencyEmployee): Observable<AgencyEmployee> {
		return this.http.delete(
			`${apiPaths.agency.employees.delete.replace('{id}', employee._id || '')}?_restore=${employee.deleted}`,
		) as Observable<AgencyEmployee>;
	}
}
