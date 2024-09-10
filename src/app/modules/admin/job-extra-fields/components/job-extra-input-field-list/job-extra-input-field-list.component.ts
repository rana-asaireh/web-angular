import { Component, OnInit } from '@angular/core';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-job-extra-input-field-list',
	templateUrl: './job-extra-input-field-list.component.html',
	styleUrls: ['./job-extra-input-field-list.component.scss'],
})
export class JobExtraInputFieldListComponent implements OnInit {
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(public jobExtraFieldsService: JobExtraFieldsService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_DELETE);
	}
}
