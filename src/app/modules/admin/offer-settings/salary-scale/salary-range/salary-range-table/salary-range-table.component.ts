import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TableColumn, TableRow } from '@shared/models/table.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent implements OnInit {
	@Output() edit: EventEmitter<any> = new EventEmitter();
	@Output() delete: EventEmitter<any> = new EventEmitter();
	@Input() columns: TableColumn[] = [];
	@Input() rows: TableRow[] = [];
	canEdit = false;
	canDelete = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_DELETE);
	}
}
