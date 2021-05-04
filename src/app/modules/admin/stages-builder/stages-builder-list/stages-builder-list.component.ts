import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ADMIN_ROLES, getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { Stage, StagesList } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
// import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DndDropEvent } from 'ngx-drag-drop';
import { StagesBuilderService } from '../stages-builder.service';

@Component({
	selector: 'hyr-stages-builder-list',
	templateUrl: './stages-builder-list.component.html',
	styleUrls: ['./stages-builder-list.component.scss'],
})
export class StagesBuilderListComponent implements OnInit {
	list: StagesList | null = null;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	selectedFilter = 'Active';
	searchQuery: any = {
		name: '',
		status: 'Active',
	};

	pagination: Pagination = getPaginationInitials();
	currentlyDraggedIndex = -1;

	constructor(
		// private currentUserService: CurrentUserService,
		private stagesBuilderService: StagesBuilderService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.loadStages();
	}

	initRoles(): void {
		// TODO: use the new permissions
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_STAGES_CONTROL);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_STAGES_CONTROL);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_STAGES_CONTROL);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.loadStages();
	}

	loadStages(): void {
		this.stagesBuilderService
			.getList({
				page: this.pagination.page,
				name: this.searchQuery.name,
				status: this.searchQuery.status,
				sortBy: 'order:asc',
			})
			.subscribe(
				(res: StagesList) => {
					this.list = res;
					this.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {},
				() => {},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadStages();
	}

	createNew(): void {
		this.router.navigate([`admin/stages-builder/create`]);
	}

	onEdit(item: Stage): void {
		this.router.navigate([`admin/stages-builder/update/${item._id}`]);
	}

	onDragStart(item: any): void {
		const index = this.list?.docs.findIndex(it => {
			return it._id === item._id;
		});
		this.currentlyDraggedIndex = index || -1;
		console.log('onDragStart => currentlyDraggedIndex', this.currentlyDraggedIndex);
	}

	onDragMoved(event: DragEvent, item: any, list: any[]): void {
		const index = list.indexOf(item);
		list.splice(index, 1);
		console.log('onDragMoved => index', index);
		console.log('onDragMoved => event', event);
	}

	onDrop(event: DndDropEvent, list?: any[]): boolean {
		console.log('onDrop ==> event', event);
		if (list) {
			let index = event.index;
			if (typeof index === 'undefined') {
				index = list.length;
			}
			// prevent dropping on fixed or after fixed stage
			if ((list[index] && list[index].fixed) || !list[index]) {
				list.splice(this.currentlyDraggedIndex, 0, event.data);
				return false;
			}
			list.splice(index, 0, event.data);
			if (list[index]) {
				const item = list[index];
				const objectToSave = {
					stage: {
						...item,
						order: index,
					},
				};
				this.stagesBuilderService.updateStage(item._id, objectToSave).subscribe(() => {});
			}
			return true;
		}
		return false;
	}

	onDelete(item: Stage): void {
		this.openDeleteConfirmation(
			item.deleted ? this.translate.instant('Restore') : this.translate.instant('Delete'),
			item.deleted
				? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
				: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
		).result.then(
			() => {
				this.stagesBuilderService.deleteStage(item._id).subscribe(
					() => {
						this.toastService.show(
							item.deleted
								? this.translate.instant('settings.stages_builder.restored_successfully')
								: this.translate.instant('settings.stages_builder.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadStages();
					},
					_ => {},
					() => {},
				);
			},
			() => {},
		);
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}
}
