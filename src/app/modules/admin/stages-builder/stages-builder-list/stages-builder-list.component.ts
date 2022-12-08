import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Pagination } from '@shared/models/pagination.model';
import { Stage, StagesList } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DndDropEvent } from 'ngx-drag-drop';
import { StagesBuilderService } from '../stages-builder.service';
import { upperCase } from '@shared/utilities/string';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-stages-builder-list',
	templateUrl: './stages-builder-list.component.html',
	styleUrls: ['./stages-builder-list.component.scss'],
})
export class StagesBuilderListComponent implements OnInit {
	@Input() hideDragPlaceholder = false;
	list: StagesList | null = null;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	selectedFilter = 'active';
	searchQuery: any = {
		name: '',
		status: 'active',
	};

	pagination: Pagination = getPaginationInitials();
	currentlyDraggedIndex = -1;
	templateId?: string;

	constructor(
		private stagesBuilderService: StagesBuilderService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.selectedFilter = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query || '';

		this.initRoles();
		this.activatedRoute.paramMap.subscribe(params => {
			this.templateId = params.get('templateId') || '';
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.loadStages();
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_DELETE);
	}

	submitSearch({ query, filter }: any): void {
		this.location.go(this.router.url);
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
				sort: 'order:asc',
				limit: 4000,
				template: this.templateId || '',
			})
			.subscribe(
				(res: StagesList) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						res.docs.forEach((stage: Stage) => {
							if (
								stage.translations &&
								stage.translations[upperCase(this.currentUserService.getCurrentLanguage())].name
							) {
								stage.name =
									stage.translations[upperCase(this.currentUserService.getCurrentLanguage())].name;
							}
						});
					}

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
		if (this.templateId) {
			this.router.navigate([`admin/stages-builder/templates/update/${this.templateId}/create`]);
		} else {
			this.router.navigate([`admin/stages-builder/create`]);
		}
	}

	onEdit(item: Stage): void {
		if (!this.templateId) {
			this.router.navigate([`admin/stages-builder/update/${item._id}`]);
		} else {
			this.router.navigate([`admin/stages-builder/templates/update/${item._id}/update/${this.templateId}`]);
		}
	}

	onDragStart(item: any): void {
		const index = this.list?.docs.findIndex(it => {
			return it._id === item._id;
		});
		this.currentlyDraggedIndex = index || -1;
	}

	onDragMoved(item: any, list: any[]): void {
		const index = list.indexOf(item);
		list.splice(index, 1);
	}

	onDrop(event: DndDropEvent, list?: any[]): void {
		if (list) {
			let index = event.index;
			if (typeof index === 'undefined') {
				index = list.length;
			}
			// prevent dropping on fixed or after fixed stage
			if (!list[index - 1] || (list[index] && list[index].fixed && list[index - 1].fixed) || !list[index]) {
				list.splice(this.currentlyDraggedIndex, 0, event.data);
				return;
			}
			list.splice(index, 0, event.data);
			if (list[index]) {
				const item = list[index];
				this.stagesBuilderService.updateStageOrder(item._id, { order: index + 1 }).subscribe(() => {});
			}
		}
	}

	onDelete(item: Stage): void {
		this.openDeleteConfirmation(
			item.deleted ? this.translate.instant('Restore') : this.translate.instant('Delete'),
			item.deleted
				? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
				: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
		).result.then(
			() => {
				this.stagesBuilderService.deleteStage(item._id, item.deleted).subscribe(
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
