import { Component, OnInit } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DndDropEvent } from 'ngx-drag-drop';

@Component({
	selector: 'hyr-stages-builder-list',
	templateUrl: './stages-builder-list.component.html',
	styleUrls: ['./stages-builder-list.component.scss'],
})
export class StagesBuilderListComponent implements OnInit {
	list: any = {
		docs: [],
	};
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_DELETE);
	}

	onDrop(event: DndDropEvent, list?: any[]): void {
		if (list && (event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			let index = event.index;

			if (typeof index === 'undefined') {
				index = list.length;
			}

			list.splice(index, 0, event.data);
			if (list[index]) {
				const item = list[index];
				const objectToSave = {
					...item,
					name: item[this.type],
					order: index,
				};
				this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(() => {});
			}
		}
	}

	createNew(): void {}
}
