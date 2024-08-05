import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { InviewsTargetedProfiles } from '@shared/models/inviews.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { InviewsService } from '../services/inviews.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-inviews-targeted-profile-list',
	templateUrl: './inviews-targeted-profile-list.component.html',
	styleUrls: ['./inviews-targeted-profile-list.component.scss'],
})
export class InviewsTargetedProfileListComponent implements OnInit {
	targetedProfileList!: InviewsTargetedProfiles;
	loading = false;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	canCreate = false;
	canEdit = false;
	canDelete = false;
	form: FormGroup = new FormGroup({});
	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private inviewsServices: InviewsService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.query || '',
			};

			this.paginationService.pagination.page = +(params.get('page') || '1');
			// get offer list list
			this.getAllList();
		});

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.INVIEWS_TARGETED_PROFILE_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.INVIEWS_TARGETED_PROFILE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.INVIEWS_TARGETED_PROFILE_DELETE);
	}

	getAllList(): any {
		this.inviewsServices
			.getTargetedProfiles({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
			})
			.subscribe(
				data => {
					this.targetedProfileList = data;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						data.totalDocs,
						data.limit,
					);
				},
				() => {},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/inviews/update/${id}`]);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	onDelete(form: any): void {
		const deleted = form.deleted;
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		if (deleted) {
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.restore_form_modal_text',
				{
					form: name,
				},
			);
		} else {
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
			modal.componentInstance.body = this.translateService.instant(
				'settings.survey.delete_form_modal_text_confirm',
				{
					form: name,
				},
			);
		}

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.inviewsServices.deleteTargetedProfile({ id: form._id, restore: deleted }).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},

						() => {
							this.loading = false;
						},
						() => {
							// set search bar filter to active
							this.getAllList();
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filtersV2Service.resetFilters($event);
	}
}
