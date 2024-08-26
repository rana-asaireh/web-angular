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

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(this.group + ADMIN_ROLES.EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(this.group + ADMIN_ROLES.EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(this.group + ADMIN_ROLES.EXTRA_FIELDS_DELETE);
	}
}
