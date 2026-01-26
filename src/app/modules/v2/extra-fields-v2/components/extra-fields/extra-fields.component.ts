import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';

@Component({
	selector: 'hyr-extra-fields',
	templateUrl: './extra-fields.component.html',
	styleUrls: ['./extra-fields.component.scss'],
})
export class ExtraFieldsComponent implements OnInit {
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	group!: string;

	constructor(
		public extraFieldsService: ExtraFieldsService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.group = this.route.snapshot.params.group;
		this.initRoles();
	}

	checkPermissions(): Record<string, string> {
		const permissionName =
			this.group === 'interview-form' ? 'INTERVIEW_EXTRA_FIELDS_' : 'FACE_TO_FACE_INTERVIEW_EXTRA_FIELDS_';
		const roles = ADMIN_ROLES as Record<string, string>;
		return {
			create: roles[permissionName + 'CREATE'],
			update: roles[permissionName + 'UPDATE'],
			delete: roles[permissionName + 'DELETE'],
		};
	}

	initRoles(): void {
		const permissions = this.checkPermissions();
		this.canCreate = this.currentUserService.hasPermission(permissions.create);
		this.canUpdate = this.currentUserService.hasPermission(permissions.update);
		this.canDelete = this.currentUserService.hasPermission(permissions.delete);
	}
}
